import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  TextField
} from '@material-ui/core';
import { useCollectionFormStyles } from './collectionFormStyles';

/**
 * CollectionFormDescription
 *
 * Reusable form component containing description field with validation display.
 * Used by both CreateCollectionModal and EditCollectionModal.
 *

 * @param {string} description - Current description value
 * @param {function} onDescriptionChange - Handler for description changes (event) => void
 * @param {string} descriptionError - Error message for description field
 * @param {boolean} isDescriptionOverLimit - Description exceeds 5000 characters
 * @param {string} className - Additional CSS class
 * @param {boolean} isEdit - If true, uses compact visibility variant (single line, no borders)
 */
const CollectionFormDescription = ({
  description,
  onDescriptionChange,
  isDescriptionOverLimit,
  className
}) => {
  const classes = useCollectionFormStyles();

  return (
    <>
      <div className={className}>
        <TextField
          fullWidth
          label="Description"
          value={description}
          onChange={onDescriptionChange}
          placeholder="Describe your collection's purpose, scope, or contents..."
          className={`${classes.formField} ${classes.descriptionField}`}
          variant="outlined"
          size="small"
          multiline
          minRows={8}
          InputLabelProps={{
            shrink: true,
            className: classes.fieldLabel,
          }}
          helperText={
            <span className={classes.helperTextContainer}>
              <span>
                {isDescriptionOverLimit && (
                  <span className={classes.helperTextUnavailable}>
                    Description cannot exceed 5000 characters
                  </span>
                )}
              </span>
              <span
                className={
                  isDescriptionOverLimit
                    ? classes.characterCountOverLimit
                    : classes.characterCount
                }
              >
                {description.length}/5000 characters
              </span>
            </span>
          }
        />
      </div>
    </>
  );
};

CollectionFormDescription.propTypes = {
  description: PropTypes.string.isRequired,
  onDescriptionChange: PropTypes.func.isRequired,
  descriptionError: PropTypes.string,
  isDescriptionOverLimit: PropTypes.bool.isRequired,
  className: PropTypes.string,
};

CollectionFormDescription.defaultProps = {
  descriptionError: '',
  className: '',
};

export default CollectionFormDescription;
