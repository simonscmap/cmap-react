import getCollectionPagePath from '../collectionPagePath';

describe('getCollectionPagePath', () => {
  it('returns an encoded slug route for a public collection', () => {
    expect(
      getCollectionPagePath({ isPublic: true, shortName: 'ocean_data 1' }),
    ).toBe('/collections/ocean_data%201');
  });

  it('returns no route for a private collection', () => {
    expect(
      getCollectionPagePath({ isPublic: false, shortName: 'ocean_data' }),
    ).toBeNull();
  });

  it('returns no route when a public collection has no slug', () => {
    expect(getCollectionPagePath({ isPublic: true, shortName: null })).toBeNull();
  });
});
