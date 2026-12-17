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
import { useDispatch } from 'react-redux';
import { usePreviewDescriptionStyles } from './previewDescriptionStyles';
import CollectionStatistics from '../components/CollectionStatistics';
import { formatCompactNumber } from '../../../shared/utility/formatCompactNumber';
import UniversalButton from '../../../shared/components/UniversalButton';
import CollectionDownloadButton from '../shared/CollectionDownloadButton';
import CollectionDownloadModal from '../myCollections/CollectionDownloadModal';
import EditCollectionModal from '../editCollection/EditCollectionModal';
import CollectionDatasetsTable from '../components/CollectionDatasetsTable';
import useCollectionsStore from '../state/collectionsStore';
import { snackbarOpen } from '../../../Redux/actions/ui';
import {
  checkInvalidDatasets,
  InvalidDatasetConfirmationDialog,
} from '../shared/copyCollectionDialogConfig';
import ReactMarkdown from 'react-markdown';

const PreviewDescription = ({ open, onClose, collection }) => {
  const classes = usePreviewDescriptionStyles();
  const dispatch = useDispatch();

  // Zustand store selectors
  const copyCollection = useCollectionsStore((state) => state.copyCollection);
  const followCollection = useCollectionsStore(
    (state) => state.followCollection,
  );
  const followPendingIds = useCollectionsStore(
    (state) => state.followPendingIds,
  );
  const followedCollections = useCollectionsStore(
    (state) => state.followedCollections,
  );
  const userCollections = useCollectionsStore((state) => state.userCollections);

  // Local state (UI-specific)
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [warningDialogData, setWarningDialogData] = useState(null);

  const isAlreadyInUserCollections = () =>
    collection.isOwner ||
    userCollections.some((userCollection) => userCollection.id === collection.id);

  if (!collection) return null;

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        classes={{ paper: classes.dialogPaper, root: classes.dialogRoot }}
        aria-labelledby="preview-collection-dialog-title"
        disableScrollLock={true}
      >
        <DialogTitle
          id="preview-collection-dialog-title"
          className={classes.dialogTitle}
        >
          <Typography
            variant="h4"
            component="div"
            className={classes.collectionTitle}
          >
            Description
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            className={classes.closeButton}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent className={classes.dialogContent}>
          {/* Header Section */}
          <Box className={classes.headerSection}>
            {collection.description && (
              <Box className={classes.descriptionBox}>
                <Typography className={classes.description}>
                  <ReactMarkdown source={collection.description} />
                </Typography>
              </Box>
            )}
          </Box>
          
        </DialogContent>

        <DialogActions className={classes.dialogActions}>
          <UniversalButton onClick={onClose} variant="default" size="large">
            CLOSE
          </UniversalButton>

          {isAlreadyInUserCollections() && (
            <UniversalButton
              onClick={handleEdit}
              variant="primary"
              size="large"
            >
              EDIT
            </UniversalButton>
          )}

        </DialogActions>
      </Dialog>


      {editModalOpen && (
        <EditCollectionModal
          open={editModalOpen}
          onClose={handleCloseEditModal}
          collectionId={collection.id}
        />
      )}

    </>
  );
};

export default PreviewDescription;
