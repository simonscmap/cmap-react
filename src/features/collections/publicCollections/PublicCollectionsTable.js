import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Tooltip,
  CircularProgress,
} from '@material-ui/core';
import UniversalButton from '../../../shared/components/UniversalButton';
import useCollectionsStore from '../state/collectionsStore';
import { snackbarOpen } from '../../../Redux/actions/ui';
import PreviewModal from '../previewModal';
import PreviewDescription from '../previewDescription';
import CollectionDownloadButton from '../shared/CollectionDownloadButton';
import CollectionDownloadModal from '../myCollections/CollectionDownloadModal';
import {
  checkInvalidDatasets,
  InvalidDatasetConfirmationDialog,
} from '../shared/copyCollectionDialogConfig';
import colors from '../../../enums/colors';
import ReactMarkdown from 'react-markdown';
import getCollectionPagePath from '../shared/collectionPagePath';

const useStyles = makeStyles((theme) => ({
  collectionLink: {
    color: colors.teal,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    display: 'inline',
    cursor: 'pointer',
    border: 0,
    padding: 0,
    background: 'none',
    font: 'inherit',
    textAlign: 'left',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  tableContainer: {
    maxHeight: 'none',
    backgroundColor: 'rgba(16, 43, 60, 0.6)',
    borderRadius: '6px',
    boxShadow:
      '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)',
    overflow: 'auto',
    position: 'relative',
    zIndex: 1,
    '& .MuiTableCell-head': {
      backgroundColor: 'rgba(30, 67, 113, 1)',
      color: '#8bc34a',
      fontWeight: 500,
      fontSize: '0.875rem',
      position: 'sticky',
      top: 0,
      zIndex: 2,
      padding: '8px 5px',
      border: 0,
      '&:first-child': {
        padding: '8px 5px 8px 16px',
      },
    },
  },
  table: {
    minWidth: 650,
  },
  tableRow: {
    border: 0,
  },
  nameCell: {
    minWidth: 275,
    maxWidth: 400,
    padding: '8px 5px 8px 16px',
    border: 0,
    color: '#ffffff',
    verticalAlign: 'top',
  },
  creatorCell: {
    maxWidth: 150,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    padding: '5px',
    border: 0,
    color: '#ffffff',
    lineHeight: '35px',
  },
  statsCell: {
    textAlign: 'center',
    padding: '5px',
    border: 0,
    color: '#ffffff',
    lineHeight: '35px',
  },
  dateCell: {
    fontSize: '0.875rem',
    color: '#ffffff',
    padding: '5px',
    border: 0,
    lineHeight: '35px',
  },
  emptyRow: {
    height: 200,
  },
  emptyCell: {
    textAlign: 'center',
    color: '#ffffff',
    padding: '5px',
    border: 0,
  },
  tooltip: {
    zIndex: '9901 !important',
  },
}));

const PublicCollectionsTable = ({ collections = [] }) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const copyCollection = useCollectionsStore((state) => state.copyCollection);
  const followCollection = useCollectionsStore((state) => state.followCollection);
  const followPendingIds = useCollectionsStore((state) => state.followPendingIds);
  const [copyingId, setCopyingId] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [previewDescriptionOpen, setPreviewDescriptionOpen] = useState(false);
  const [selectedDownloadCollection, setSelectedDownloadCollection] =
    useState(null);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [warningDialogData, setWarningDialogData] = useState(null);

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('sv-SE'); // YYYY-MM-DD format
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleCopy = async (collectionId) => {
    setCopyingId(collectionId);

    try {
      // Get collection with datasets (already loaded in store)
      const collection = collections.find((c) => c.id === collectionId);

      // Check for invalid datasets using shared helper
      const { invalidDatasets, validDatasets, hasInvalidDatasets } =
        checkInvalidDatasets(collection);

      if (hasInvalidDatasets) {
        // Show warning dialog - wait for user confirmation
        setWarningDialogOpen(true);
        setWarningDialogData({
          collectionId,
          collectionName: collection.name,
          invalidCount: invalidDatasets.length,
          validCount: validDatasets.length,
          invalidDatasets: invalidDatasets,
        });
        return; // Exit and wait for dialog response
      }

      // No invalid datasets - proceed directly with copy
      await performCopy(collectionId);
    } catch (error) {
      console.error('Failed to copy collection:', error);
      dispatch(
        snackbarOpen(error.message || 'Failed to copy collection', {
          severity: 'error',
          position: 'top',
        }),
      );
    } finally {
      setCopyingId(null);
    }
  };

  const performCopy = async (collectionId) => {
    try {
      const result = await copyCollection(collectionId);
      dispatch(
        snackbarOpen(`Collection "${result.name}" copied successfully`, {
          severity: 'info',
          position: 'top',
        }),
      );
    } catch (error) {
      throw error;
    }
  };

  const handleWarningConfirm = async () => {
    setWarningDialogOpen(false);
    await performCopy(warningDialogData.collectionId);
    setWarningDialogData(null);
  };

  const handleWarningCancel = () => {
    setWarningDialogOpen(false);
    setWarningDialogData(null);
    setCopyingId(null); // Reset copying state
  };

  const handleFollow = async (collection) => {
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

  const handleDownload = (collection) => {
    setSelectedDownloadCollection(collection);
    setDownloadModalOpen(true);
  };

  const handleCloseDownload = () => {
    setDownloadModalOpen(false);
    setSelectedDownloadCollection(null);
  };

  const handlePreview = (collection) => {
    setSelectedCollection(collection);
    setPreviewModalOpen(true);
  };

  const handleClosePreview = () => {
    setPreviewModalOpen(false);
    setSelectedCollection(null);
  };

  const handlePreviewDescription = (collection) => {
    setSelectedCollection(collection);
    setPreviewDescriptionOpen(true);
  };

  const handleClosePreviewDescription = () => {
    setPreviewDescriptionOpen(false);
    setSelectedCollection(null);
  }

  const tableContainerStyle = {
    maxHeight: 'none',
    backgroundColor: 'rgba(16, 43, 60, 0.6)',
    borderRadius: '6px',
    boxShadow:
      '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px 0px rgba(0,0,0,0.14),0px 1px 3px 0px rgba(0,0,0,0.12)',
    overflow: 'auto',
    position: 'relative',
    zIndex: 1,
  };

  return (
    <>
      <PreviewModal
        key={`preview-${selectedCollection?.id}`}
        open={previewModalOpen}
        onClose={handleClosePreview}
        collection={selectedCollection}
      />
      <PreviewDescription
        key={`description-${selectedCollection?.id}`}
        open={previewDescriptionOpen}
        onClose={handleClosePreviewDescription}
        collection={selectedCollection}
      />
      <CollectionDownloadModal
        key={selectedDownloadCollection?.id}
        open={downloadModalOpen}
        onClose={handleCloseDownload}
        collection={selectedDownloadCollection}
      />
      <InvalidDatasetConfirmationDialog
        open={warningDialogOpen}
        warningDialogData={warningDialogData}
        onConfirm={handleWarningConfirm}
        onCancel={handleWarningCancel}
      />
      <TableContainer component={Paper} style={tableContainerStyle}>
        <Table
          stickyHeader
          size="small"
          className={classes.table}
          aria-label="public collections table"
        >
          <TableHead
            style={{
              backgroundColor: 'rgba(30, 67, 113, 1)',
              position: 'sticky',
              top: 0,
              zIndex: 2,
            }}
          >
            <TableRow>
              <TableCell
                style={{
                  padding: '8px 5px 8px 16px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Collection Name
              </TableCell>
              <TableCell
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Creator
              </TableCell>
              <TableCell
                align="center"
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Datasets
              </TableCell>
              <TableCell
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Created
              </TableCell>
              <TableCell
                align="center"
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Views
              </TableCell>
              <TableCell
                align="center"
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Downloads
              </TableCell>
              <TableCell
                align="center"
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Copies
              </TableCell>
              <TableCell
                align="center"
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Followers
              </TableCell>
              <TableCell
                style={{
                  padding: '8px 5px',
                  border: 0,
                  color: '#8bc34a',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  backgroundColor: 'rgba(30, 67, 113, 1)',
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {collections.length === 0 ? (
              <TableRow className={classes.emptyRow}>
                <TableCell colSpan={9} className={classes.emptyCell}>
                  <Typography variant="body1">
                    No collections to display
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              collections.map((collection) => {
                const collectionPagePath = getCollectionPagePath(collection);
                return (
                  <TableRow key={collection.id} className={classes.tableRow}>
                    <TableCell className={classes.nameCell}>
                      <Box>
                        <Typography
                          variant="body2"
                          component={collectionPagePath ? Link : 'button'}
                          to={collectionPagePath || undefined}
                          type={collectionPagePath ? undefined : 'button'}
                          className={classes.collectionLink}
                          onClick={
                            collectionPagePath
                              ? undefined
                              : () => handlePreview(collection)
                          }
                        >
                          {collection.name}
                        </Typography>
                        {collection.description && (
                          <Typography
                            variant="caption"
                            onClick={() => handlePreviewDescription(collection)}
                            style={{
                              color: 'rgba(255, 255, 255, 0.7)',
                              wordWrap: 'break-word',
                              lineHeight: '1.2',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            <ReactMarkdown source={collection.description} />
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell className={classes.creatorCell}>
                      <Box
                        display="flex"
                        flexDirection="column"
                        justifyContent="center"
                      >
                        <Typography
                          variant="body2"
                          noWrap
                          style={{ color: '#ffffff' }}
                        >
                          {collection.ownerName}
                        </Typography>
                        {collection.ownerAffiliation && (
                          <Typography
                            variant="caption"
                            style={{ color: 'rgba(255, 255, 255, 0.7)' }}
                            noWrap
                          >
                            {collection.ownerAffiliation}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="center" className={classes.statsCell}>
                      <Typography variant="body2" noWrap>
                        {collection.datasetCount || 0}
                      </Typography>
                    </TableCell>
                    <TableCell className={classes.dateCell}>
                      <Typography variant="body2" noWrap>
                        {formatDate(collection.createdDate)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" className={classes.statsCell}>
                      <Typography variant="body2" noWrap>
                        {collection.views ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" className={classes.statsCell}>
                      <Typography variant="body2" noWrap>
                        {collection.downloads ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" className={classes.statsCell}>
                      <Typography variant="body2" noWrap>
                        {collection.copies ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" className={classes.statsCell}>
                      <Typography variant="body2" noWrap>
                        {collection.followerCount ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell className={classes.statsCell}>
                      <Box display="flex" flexDirection="row" alignItems="center" style={{ gap: '4px', flexWrap: 'nowrap' }}>
                        <CollectionDownloadButton
                          disabled={
                            !collection.datasets || collection.datasets.length === 0
                          }
                          onClick={() => handleDownload(collection)}
                          size="medium"
                          label="Download"
                        />
                        <UniversalButton
                          variant="primary"
                          size="medium"
                          onClick={() => handleCopy(collection.id)}
                          disabled={copyingId === collection.id}
                        >
                          {copyingId === collection.id ? (
                            <CircularProgress
                              size={14}
                              style={{ color: 'rgba(105, 255, 242, 0.2)' }}
                            />
                          ) : (
                            'Copy'
                          )}
                        </UniversalButton>
                        {!collection.isOwner && (
                          <UniversalButton
                            variant={collection.isFollowing ? 'primary' : 'primary'}
                            size="medium"
                            onClick={() => handleFollow(collection)}
                            disabled={collection.isFollowing || followPendingIds.has(collection.id)}
                          >
                            {followPendingIds.has(collection.id) ? (
                              <CircularProgress
                                size={14}
                                style={{ color: 'rgba(105, 255, 242, 0.2)' }}
                              />
                            ) : collection.isFollowing ? (
                              'Following'
                            ) : (
                              'Follow'
                            )}
                          </UniversalButton>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default PublicCollectionsTable;
