import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  CircularProgress,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useDispatch } from 'react-redux';
import colors from '../../../enums/colors';
import MetadataRow from './MetadataRow';
import UniversalButton from '../../../shared/components/UniversalButton';
import ConfirmationPopover from '../../../shared/components/ConfirmationPopover';
import CollectionDownloadButton from '../shared/CollectionDownloadButton';
import useCollectionsStore from '../state/collectionsStore';
import CollectionDownloadModal from './CollectionDownloadModal';
import PreviewModal from '../previewModal';
import PreviewDescription from '../previewDescription';
import CollectionStatusBadge from '../components/CollectionStatusBadge';
import { snackbarOpen } from '../../../Redux/actions/ui';
import ReactMarkdown from 'react-markdown';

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
    border: `1px solid ${colors.secondary}`,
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
    color: 'rgb(105, 255, 242)',
    overflowWrap: 'break-word',
    textAlign: 'left',
    background: 'none',
    border: 0,
    padding: 0,
    cursor: 'pointer',
  },
  statusChips: {
    display: 'flex',
    gap: theme.spacing(0.5),
    alignItems: 'center',
    flexWrap: 'wrap',
  },
}));

const FollowedCollectionCard = ({ collection, isPending }) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const unfollowCollection = useCollectionsStore((state) => state.unfollowCollection);
  const followPendingIds = useCollectionsStore((state) => state.followPendingIds);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [unfollowAnchor, setUnfollowAnchor] = useState(null);
  const [previewDescriptionOpen, setPreviewDescriptionOpen] = useState(false);

  const isUnfollowPending = followPendingIds.has(collection.id);

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const dateStr = date.toLocaleDateString('sv-SE');
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${dateStr}, ${timeStr}`;
  };

  const handleUnfollowClick = (event) => {
    setUnfollowAnchor(event.currentTarget);
  };

  const handleUnfollowCancel = () => {
    setUnfollowAnchor(null);
  };

  const handleUnfollowConfirm = async () => {
    setUnfollowAnchor(null);
    try {
      await unfollowCollection(collection.id);
      dispatch(
        snackbarOpen(`Unfollowed "${collection.name}"`, {
          position: 'top',
          severity: 'info',
        }),
      );
    } catch (error) {
      dispatch(
        snackbarOpen(error.message || 'Failed to unfollow collection', {
          position: 'top',
          severity: 'error',
        }),
      );
    }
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

  return (
    <Box className={classes.cardContainer}>
      <Card className={classes.card}>
        <CardContent className={classes.cardContent}>
          <Box className={classes.titleRow}>
            <Typography
              variant="h5"
              component="button"
              type="button"
              className={classes.title}
              onClick={handlePreview}
            >
              {collection.name}
            </Typography>
            <Box className={classes.statusChips}>
              <CollectionStatusBadge
                isFollowing={true}
                ownerName={collection.ownerName}
              />
            </Box>
          </Box>

          {collection.description && (
            <Typography
              variant="body2"
              onClick={handlePreviewDescription}
              paragraph
              style={{
                color: 'white', 
                fontSize: '1rem',
                wordWrap: 'break-word',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
              }}
            >
              <ReactMarkdown source={collection.description} />
            </Typography>
          )}

          <Box className={classes.metadataSection}>
            <MetadataRow
              label="Dataset Count"
              value={collection.datasetCount || 0}
              isCount={true}
            />
            <MetadataRow
              label="Date Followed"
              value={formatDateTime(collection.followDate)}
            />
          </Box>
        </CardContent>

        <CardActions className={classes.cardActions}>
          <UniversalButton
            variant="secondary"
            size="medium"
            onClick={handleUnfollowClick}
            disabled={isUnfollowPending}
          >
            {isUnfollowPending ? (
              <CircularProgress
                size={14}
                style={{ color: 'rgba(158, 158, 158, 0.5)' }}
              />
            ) : (
              'UNFOLLOW'
            )}
          </UniversalButton>
          <Box style={{ flexGrow: 1 }} />
          {collection.description && (
            <UniversalButton
              variant="primary"
              size="medium"
              onClick={handlePreviewDescription}
            >
              DESCRIPTION
          </UniversalButton>
          )}
          <Box className={classes.buttonGroup}>
            <CollectionDownloadButton
              disabled={!collection.datasetCount}
              onClick={handleDownload}
              size="medium"
            />
          </Box>
        </CardActions>

        <CollectionDownloadModal
          open={downloadModalOpen}
          onClose={handleCloseDownloadModal}
          collection={collection}
        />
        

        <ConfirmationPopover
          open={Boolean(unfollowAnchor)}
          anchorEl={unfollowAnchor}
          onClose={handleUnfollowCancel}
          title="Unfollow Collection?"
          message="This collection will be removed from your My Collections view."
          actions={[
            { label: 'CANCEL', onClick: handleUnfollowCancel, variant: 'default' },
            { label: 'UNFOLLOW', onClick: handleUnfollowConfirm, variant: 'secondary' },
          ]}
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

FollowedCollectionCard.propTypes = {
  collection: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    ownerName: PropTypes.string,
    datasetCount: PropTypes.number,
    modifiedDate: PropTypes.string,
  }).isRequired,
  isPending: PropTypes.bool,
};

FollowedCollectionCard.defaultProps = {
  isPending: false,
};

export default FollowedCollectionCard;
