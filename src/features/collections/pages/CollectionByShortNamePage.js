import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, Typography, Grid } from '@material-ui/core';
import { useParams } from 'react-router-dom';
import Page2 from '../../../Components/Common/Page2';
import collectionsAPI from '../api/collectionsApi';
import { usePreviewModalStyles } from '../previewModal/previewModalStyles';
import ReactMarkdown from 'react-markdown';
import CollectionStatistics from '../components/CollectionStatistics';
import CollectionDatasetsTable from '../components/CollectionDatasetsTable';
import { formatCompactNumber } from '../../../shared/utility/formatCompactNumber';
import { snackbarOpen } from '../../../Redux/actions/ui';
import { useDispatch } from 'react-redux';

const CollectionByShortNamePage = () => {

  const { shortName } = useParams();
  const [collection, setCollection] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalRows, setTotalRows] = useState(0);
  const classes = usePreviewModalStyles();
  const dispatch = useDispatch();

  useEffect(() => {
    let isCurrentRequest = true;
    setCollection(null);
    setIsLoading(true);
    setError(null);

    collectionsAPI
      .getCollectionByShortName(shortName, { includeDatasets: true })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Collection not found or not publicly accessible.');
          }
          if (response.status === 401) {
            throw new Error('Please sign in to view this collection.');
          }
          throw new Error(
            `Failed to load collection: ${response.status} ${response.statusText}`,
          );
        }
        return response.json();
      })
      .then((data) => {
        if (isCurrentRequest) {
          setCollection(data);
          setIsLoading(false);
        }
      })
      .catch((requestError) => {
        if (isCurrentRequest) {
          setError(requestError.message);
          setIsLoading(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [shortName]);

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

  if (isLoading) {
    return (
      <Page2 bgVariant="slate2">
        <Box
          minHeight="60vh"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <CircularProgress aria-label="Loading collection" color="primary" />
        </Box>
      </Page2>
    );
  }

  if (error || !collection) {
    return (
      <Page2 bgVariant="slate2">
        <Box
          minHeight="60vh"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Typography role="alert" variant="h6">
            {error || 'Collection data is unavailable.'}
          </Typography>
        </Box>
      </Page2>
    );
  }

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

  return (
    <Page2 bgVariant="slate2">
      {collection && (
        <Grid container className={classes.outerContainer}>
          <Grid item xs={12}>
            <Typography
                variant="h4"
                component="div"
                className={classes.collectionTitle}
              >
                {collection.name}
              </Typography>
              <Grid container spacing={3}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <div className={classes.horizontalFlex}>
                  <div className={classes.descriptionContainer}>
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
                  </div>
                </div>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}
    </Page2>
  );
};

export default CollectionByShortNamePage;
