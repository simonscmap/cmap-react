const getCollectionPagePath = (collection) => {
  if (
    !collection.isPublic ||
    typeof collection.shortName !== 'string' ||
    collection.shortName.trim().length === 0
  ) {
    return null;
  }

  return `/collections/${encodeURIComponent(collection.shortName)}`;
};

export default getCollectionPagePath;
