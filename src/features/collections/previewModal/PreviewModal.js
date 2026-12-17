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
import { usePreviewModalStyles } from './previewModalStyles';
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

const PreviewModal = ({ open, onClose, collection }) => {
  const classes = usePreviewModalStyles();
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
  const [copying, setCopying] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [warningDialogData, setWarningDialogData] = useState(null);

  if (!collection) return null;

  const formatCreatedDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Handle data loaded from table
  const handleDataLoaded = (data, calculatedTotalRows) => {
    setTotalRows(calculatedTotalRows || 0);
  };

  // Handle errors from table
  const handleTableError = (message, severity) => {
    dispatch(
      snackbarOpen(message, {
        severity: severity || 'error',
        position: 'top',
      }),
    );
  };

  const isAlreadyInUserCollections = () =>
    collection.isOwner ||
    userCollections.some((userCollection) => userCollection.id === collection.id);

  const isFollowing =
    collection.isFollowing ||
    followedCollections.some(
      (followedCollection) => followedCollection.id === collection.id,
    );

  // Prepare statistics for CollectionStatistics component
  const stats = [
    {
      value: collection.datasetCount || 0,
      label: 'Datasets',
    },
    {
      value: formatCompactNumber(totalRows),
      label: 'Rows',
    },
    {
      value: collection.downloads || 0,
      label: 'Downloads',
    },
    {
      value: formatCreatedDate(collection.createdDate),
      label: 'Created',
    },
  ];

  const handleCopy = async () => {
    if (isAlreadyInUserCollections()) {
      return false;
    }

    // Check for invalid datasets using shared helper
    const { invalidDatasets, validDatasets, hasInvalidDatasets } =
      checkInvalidDatasets(collection);

    if (hasInvalidDatasets) {
      // Show warning dialog - wait for user confirmation
      setWarningDialogOpen(true);
      setWarningDialogData({
        collectionName: collection.name,
        invalidCount: invalidDatasets.length,
        validCount: validDatasets.length,
        invalidDatasets: invalidDatasets,
      });
      return; // Exit and wait for dialog response
    }

    // No invalid datasets - proceed directly
    await performCopy();
  };

  const performCopy = async () => {
    if (isAlreadyInUserCollections()) {
      return false;
    }

    setCopying(true);
    try {
      const result = await copyCollection(collection.id);
      dispatch(
        snackbarOpen(`Collection "${result.name}" copied successfully`, {
          severity: 'info',
          position: 'top',
        }),
      );
    } catch (error) {
      console.error('Failed to copy collection:', error);
      dispatch(
        snackbarOpen(error.message || 'Failed to copy collection', {
          severity: 'error',
          position: 'top',
        }),
      );
    } finally {
      setCopying(false);
    }
  };

  const handleFollow = async () => {
    try {
      await followCollection(collection.id);
      dispatch(
        snackbarOpen(`Now following "${collection.name}"`, {
          severity: 'success',
          position: 'top',
        }),
      );
    } catch (error) {
      dispatch(
        snackbarOpen(error.message || 'Failed to follow collection', {
          severity: 'error',
          position: 'top',
        }),
      );
    }
  };

  const handleWarningConfirm = async () => {
    setWarningDialogOpen(false);
    await performCopy();
    setWarningDialogData(null);
  };

  const handleWarningCancel = () => {
    setWarningDialogOpen(false);
    setWarningDialogData(null);
  };

  const handleDownload = () => {
    setDownloadModalOpen(true);
  };

  const handleCloseDownloadModal = () => {
    setDownloadModalOpen(false);
  };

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
            {collection.name}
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
            <Typography className={classes.creatorInfo}>
              Created by {collection.ownerName}
              {collection.ownerAffiliation &&
                ` (${collection.ownerAffiliation})`}{' '}
              • {collection.isPublic ? 'Public Collection' : 'Private Collection'}
            </Typography>
            {collection.description && (
              <Box className={classes.descriptionBox}>
                <Typography className={classes.description}>
                  <ReactMarkdown source={collection.description} />
                </Typography>
              </Box>
            )}
          </Box>

          {/* Stats Bar */}
          <Box className={classes.statsSection}>
            <CollectionStatistics stats={stats} itemsPerRow={4} />
          </Box>

          {/* Datasets Table */}
          <Box className={classes.datasetsSection}>
            <Typography variant="h6" className={classes.sectionTitle}>
              Datasets
            </Typography>
            <CollectionDatasetsTable
              collectionId={collection.id}
              skipViewTracking={collection.isOwner}
              emptyMessage='This collection does not contain any datasets.'
              datasetShortNames={
                collection.datasets
                  ?.map((d) => d.datasetShortName)
                  .filter(
                    (name) =>
                      name !== undefined && name !== null && name !== '',
                  ) || []
              }
              // 'rows' column definition commented out in CollectionDatasetsTable
              columns={['name', 'type', 'region', 'dateRange', 'rows']}
              onDataLoaded={handleDataLoaded}
              onError={handleTableError}
              maxHeight={400}
            />
          </Box>
        </DialogContent>

        <DialogActions className={classes.dialogActions}>
          <UniversalButton onClick={onClose} variant="default" size="large">
            CLOSE
          </UniversalButton>
           {!collection.isOwner && (
            <UniversalButton
              onClick={handleFollow}
              variant={isFollowing ? 'secondary' : 'primary'}
              size="large"
              disabled={isFollowing || followPendingIds.has(collection.id)}
            >
              {followPendingIds.has(collection.id) ? (
                <CircularProgress
                  size={14}
                  style={{ color: 'rgba(105, 255, 242, 0.2)' }}
                />
              ) : isFollowing ? (
                'FOLLOWING'
              ) : (
                'FOLLOW'
              )}
            </UniversalButton>
          )}
          <UniversalButton
            onClick={handleCopy}
            variant="primary"
            size="large"
            disabled={copying || isAlreadyInUserCollections()}
          >
            {copying ? (
              <CircularProgress
                size={14}
                style={{ color: 'rgba(105, 255, 242, 0.2)' }}
              />
            ) : (
              'COPY TO MY COLLECTIONS'
            )}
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
          <CollectionDownloadButton
            disabled={!collection.datasets || collection.datasets.length === 0}
            onClick={handleDownload}
            size="large"
            label="DOWNLOAD COLLECTION"
          />
        </DialogActions>
      </Dialog>

      <CollectionDownloadModal
        open={downloadModalOpen}
        onClose={handleCloseDownloadModal}
        collection={collection}
      />

      {editModalOpen && (
        <EditCollectionModal
          open={editModalOpen}
          onClose={handleCloseEditModal}
          collectionId={collection.id}
        />
      )}

      <InvalidDatasetConfirmationDialog
        open={warningDialogOpen}
        warningDialogData={warningDialogData}
        onConfirm={handleWarningConfirm}
        onCancel={handleWarningCancel}
      />
    </>
  );
};

export default PreviewModal;
