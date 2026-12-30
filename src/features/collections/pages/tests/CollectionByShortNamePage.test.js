import React from 'react';
import { render, screen } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { MemoryRouter, Route } from 'react-router-dom';
import collectionsAPI from '../../api/collectionsApi';
import CollectionByShortNamePage from '../CollectionByShortNamePage';

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
}));

jest.mock('../../api/collectionsApi', () => ({
  __esModule: true,
  default: {
    getCollectionByShortName: jest.fn(),
  },
}));

jest.mock('../../components/CollectionDatasetsTable', () => ({
  __esModule: true,
  default: () => <div data-testid="collection-datasets" />,
}));

describe('CollectionByShortNamePage', () => {
  const renderPage = () =>
    render(
      <MemoryRouter initialEntries={['/collections/ocean_data']}>
        <Route path="/collections/:shortName">
          <CollectionByShortNamePage />
        </Route>
      </MemoryRouter>,
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and displays the collection returned for the URL short name', async () => {
    collectionsAPI.getCollectionByShortName.mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        shortName: 'ocean_data',
        name: 'Ocean Data',
        datasetCount: 0,
        datasets: [],
        createdDate: '2024-01-01T00:00:00.000Z',
        isPublic: true,
        isOwner: false,
      }),
    });

    renderPage();
    expect(screen.getByLabelText('Loading collection')).toBeInTheDocument();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(screen.getByText('Ocean Data')).toBeInTheDocument();
    expect(screen.getByTestId('collection-datasets')).toBeInTheDocument();
    expect(collectionsAPI.getCollectionByShortName).toHaveBeenCalledWith(
      'ocean_data',
      { includeDatasets: true },
    );
  });

  it('shows a visible message when the collection cannot be found', async () => {
    collectionsAPI.getCollectionByShortName.mockResolvedValue({
      ok: false,
      status: 404,
    });

    renderPage();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Collection not found or not publicly accessible.',
    );
  });
});
