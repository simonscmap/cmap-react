import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  CircularProgress,
  Link as MuiLink,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useDispatch } from 'react-redux';
import { Warning as WarningIcon } from '@material-ui/icons';
import colors from '../../../enums/colors';
import MetadataRow from './MetadataRow';
import DeleteButton from '../components/DeleteButton';
import UniversalButton from '../../../shared/components/UniversalButton';
import CollectionDownloadButton from '../shared/CollectionDownloadButton';
import useCollectionsStore from '../state/collectionsStore';
import CollectionDownloadModal from './CollectionDownloadModal';
import EditCollectionModal from '../editCollection/EditCollectionModal';
import PreviewModal from '../previewModal';
import PreviewDescription from '../previewDescription';
import CollectionStatusBadge from '../components/CollectionStatusBadge';
import { snackbarOpen } from '../../../Redux/actions/ui';
import ReactMarkdown from 'react-markdown';
import getCollectionPagePath from '../shared/collectionPagePath';

const useStyles = makeStyles((theme) => ({
  cardContainer: {
    position: 'relative',
    height: '100%',
    minWidth: 0,
  },
  card: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    border: `1px solid ${colors.teal}`,
    '&:hover': {
      boxShadow: theme.shadows[4],
    },
  },
  pendingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    borderRadius: theme.shape.borderRadius,
  },
  cardContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing(1),
    display: 'flex',
    flexDirection: 'column',
  },
  metadataSection: {
    marginTop: 'auto',
  },
  cardActions: {
    padding: theme.spacing(2),
    paddingTop: theme.spacing(1),
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: theme.spacing(0.5),
    marginTop: 'auto',
  },
  buttonGroup: {
    display: 'flex',
    gap: theme.spacing(0.5),
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    marginBottom: theme.spacing(2),
    flexWrap: 'wrap',
  },
  title: {
    fontWeight: 400,
    lineHeight: 1.3,
    flexGrow: 1,
    minWidth: 0,
    fontSize: '1.4em',
    fontFamily: 'inherit',
    color: colors.teal,
    overflowWrap: 'break-word',
    textAlign: 'left',
    background: 'none',
    border: 0,
    padding: 0,
    cursor: 'pointer',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  statusChips: {
    display: 'flex',
    gap: theme.spacing(0.5),
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  warningSection: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(0.5),
  },
  warningText: {
    color: colors.errorYellow,
    fontSize: '0.75rem',
  },
  warningIcon: {
    color: colors.errorYellow,
    fontSize: '1rem',
  },
  descriptionContainer: {
    position: 'relative',
  },
  readMoreLink: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    transform: 'translateY(-4px)',
    border: 0,
    padding: `0 0 0 ${theme.spacing(0.5)}px`,
    cursor: 'pointer',
    content: '',
    display: 'inline-block',
    width: '1em',
    height: '1em',
    marginLeft: '0.25em',
    backgroundSize: '100%',
    backgroundImage:
      'url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20fill=%22%23ffffff%22%20viewBox=%220%200%2012.2%2012.2%22%20width=%2214%22%20height=%2214%22%3E%3Cpath%20d=%22M5.7%200v1.5h4L4.5%206.7l1%201.1%205.3-5.2v3.9h1.4V0z%22/%3E%3Cpath%20fill=%22none%22%20d=%22M3.4%206.7l3-2.9H1.5v7h7V5.9l-3%202.9z%22/%3E%3Cpath%20d=%22M8.5%205.9v4.9h-7v-7h4.9l1.5-1.6H0v10h10V4.4z%22/%3E%3C/svg%3E")',
  },
}));

const CollectionCard = ({ collection, isPending = false }) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const deleteCollection = useCollectionsStore(
    (state) => state.deleteCollection,
  );
  const justCreatedId = useCollectionsStore((state) => state.justCreatedId);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewDescriptionOpen, setPreviewDescriptionOpen] = useState(false);

  // Check if this collection is the newly created one
  const isNew = collection.id === justCreatedId;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('sv-SE'); // YYYY-MM-DD format
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('sv-SE'); // YYYY-MM-DD format
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${dateStr}, ${timeStr}`;
  };

  const invalidDatasetCount = collection.datasets
    ? collection.datasets.filter((dataset) => dataset.isInvalid === true).length
    : 0;

  const collectionPagePath = getCollectionPagePath(collection);

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
  };

  const handleDownload = () => {
    setDownloadModalOpen(true);
  };

  const handlePreview = () => {
    setPreviewModalOpen(true);
  };

  const handleClosePreview = () => {
    setPreviewModalOpen(false);
  };
  const handlePreviewDescription = () => {
    setPreviewDescriptionOpen(true);
  };

  const handleClosePreviewDescription = () => {
    setPreviewDescriptionOpen(false);
  }

  const handleCloseDownloadModal = () => {
    setDownloadModalOpen(false);
  };

  const handleDelete = async () => {
    try {
      await deleteCollection(collection.id);
      dispatch(
        snackbarOpen(`Collection "${collection.name}" deleted successfully`, {
          position: 'top',
          severity: 'success',
        }),
      );
    } catch (error) {
      // Error already logged in store, show user-friendly message
      const errorMessage = error.message
        ? `${error.message.replace('collection', `collection "${collection.name}"`)}`
        : 'Failed to delete collection';
      dispatch(
        snackbarOpen(errorMessage, {
          position: 'top',
          severity: 'error',
        }),
      );
    }
  };

  return (
    <Box className={classes.cardContainer}>
      <Card className={classes.card}>
        <CardContent className={classes.cardContent}>
          <Box className={classes.titleRow}>
            <Typography
              variant="h5"
              component={collectionPagePath ? Link : 'button'}
              to={collectionPagePath || undefined}
              type={collectionPagePath ? undefined : 'button'}
              className={classes.title}
              onClick={collectionPagePath ? undefined : handlePreview}
            >
              {collection.name}
            </Typography>
            <Box className={classes.statusChips}>
              <CollectionStatusBadge
                isPublic={collection.isPublic}
                isNew={isNew}
              />
            </Box>
          </Box>

          {collection.description && (
            <Box className={classes.descriptionContainer}>
              <Typography
                variant="body2"
                onClick={handlePreviewDescription}
                style={{
                  color: 'white',
                  fontSize: '1rem',
                  wordWrap: 'break-word',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  paddingRight: '1.0rem',
                  marginBottom: 0,
                }}
              >
                <ReactMarkdown source={collection.description} />
              </Typography>
              <MuiLink
                component="button"
                className={classes.readMoreLink}
                onClick={handlePreviewDescription}
              >
              </MuiLink>
            </Box>
          )}

          <Box className={classes.metadataSection}>
            <MetadataRow
              label="Dataset Count"
              value={collection.datasetCount || 0}
              isCount={true}
            />
            <MetadataRow
              label="Last Modified"
              value={formatDateTime(collection.modifiedDate)}
            />
            {invalidDatasetCount > 0 && (
              <MetadataRow
                label="Invalid Datasets"
                value={invalidDatasetCount}
                isCount={true}
                labelColor={colors.errorYellow}
              />
            )}
          </Box>
        </CardContent>

        <CardActions className={classes.cardActions}>
          <DeleteButton
            title="Delete Collection?"
            message="Are you sure you want to delete this collection? This action is permanent and cannot be undone."
            followerCount={collection.followerCount}
            onDelete={handleDelete}
          />
          <Box style={{ flexGrow: 1, marginLeft: 'auto' }}>
            {collection.hasInvalidDatasets && (
              <Box className={classes.warningSection}>
                <WarningIcon className={classes.warningIcon} />
                <Typography className={classes.warningText}>
                  Contains inactive datasets
                </Typography>
              </Box>
            )}
          </Box>
          <Box className={classes.buttonGroup}>
            {/* {collection.description && (
            <UniversalButton
              variant="primary"
              size="medium"
              onClick={handlePreviewDescription}
            >
              DESCRIPTION
            </UniversalButton>
            )} */}
            <UniversalButton
              variant="primary"
              size="medium"
              onClick={handleEdit}
            >
              EDIT
            </UniversalButton>
            <CollectionDownloadButton
              disabled={!collection.datasetCount}
              onClick={handleDownload}
              size="medium"
            />
          </Box>
        </CardActions>

        {editModalOpen && (
          <EditCollectionModal
            open={editModalOpen}
            onClose={handleCloseEditModal}
            collectionId={collection.id}
          />
        )}

        <CollectionDownloadModal
          open={downloadModalOpen}
          onClose={handleCloseDownloadModal}
          collection={collection}
        />
      </Card>

      <PreviewModal
        key={`preview-${collection.id}`}
        open={previewModalOpen}
        onClose={handleClosePreview}
        collection={collection}
      />

      <PreviewDescription
        key={`description-${collection.id}`}
        open={previewDescriptionOpen}
        onClose={handleClosePreviewDescription}
        collection={collection}
      />

      {isPending && (
        <Box className={classes.pendingOverlay}>
          <CircularProgress size={60} style={{ color: colors.primary }} />
        </Box>
      )}
    </Box>
  );
};

export default CollectionCard;
