import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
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
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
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
  const collectionPagePath = getCollectionPagePath(collection);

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
                isFollowing={true}
                ownerName={collection.ownerName}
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
