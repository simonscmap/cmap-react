import React from 'react';
import { render, screen } from '@testing-library/react';
import CollectionFormFields from '../CollectionFormFields';

jest.mock('../../createModal', () => ({
  PublicVisibilityWarning: () => null,
  PrivateVisibilityWarning: () => null,
}));

describe('CollectionFormFields', () => {
  const defaultProps = {
    name: 'Ocean Data',
    isPublic: false,
    onNameChange: jest.fn(),
    onVisibilityChange: jest.fn(),
    onSetIsPublic: jest.fn(),
    nameValidationState: 'unchanged',
    isNameOverLimit: false,
  };

  it('displays the collection slug in edit mode', () => {
    render(
      <CollectionFormFields
        {...defaultProps}
        shortName="ocean_data"
        isEdit
      />,
    );

    const slugField = screen.getByDisplayValue('ocean_data');
    expect(slugField).toBeInTheDocument();
    expect(slugField).toHaveAttribute('readonly');
  });

  it('shows that a missing slug will be generated when saved', () => {
    render(<CollectionFormFields {...defaultProps} shortName="" isEdit />);

    expect(screen.getByDisplayValue('Generated when saved')).toBeInTheDocument();
  });

  it('does not show the slug field in create mode', () => {
    render(<CollectionFormFields {...defaultProps} />);

    expect(screen.queryByDisplayValue('Generated when saved')).toBeNull();
  });
});
