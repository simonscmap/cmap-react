import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  CircularProgress,
} from '@material-ui/core';

import { Close } from '@material-ui/icons';
import UniversalButton from '../../../shared/components/UniversalButton';

const ReviewModal = ({ open, onClose }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">Review Your Metadata</Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1">
          Please review your metadata before submitting.
        </Typography>
      </DialogContent>
      <DialogActions>
        <UniversalButton onClick={onClose} color="secondary">
          Cancel
        </UniversalButton>
        <UniversalButton onClick={onClose} color="primary">
          Submit
        </UniversalButton>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewModal;