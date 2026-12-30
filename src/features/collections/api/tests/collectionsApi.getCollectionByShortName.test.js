import collectionsAPI from '../collectionsApi';
import { apiUrl } from '../../../../api/config';

global.fetch = jest.fn();

describe('collectionsAPI.getCollectionByShortName', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests a collection by encoded short name and includes datasets by default', async () => {
    const response = { ok: true, status: 200 };
    global.fetch.mockResolvedValue(response);

    await collectionsAPI.getCollectionByShortName('ocean_data');

    expect(global.fetch).toHaveBeenCalledWith(
      `${apiUrl}/api/collections/findByName/ocean_data`,
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('encodes the short name and passes the includeDatasets option', async () => {
    const response = { ok: true, status: 200 };
    global.fetch.mockResolvedValue(response);

    await collectionsAPI.getCollectionByShortName('ocean & data', {
      includeDatasets: false,
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `${apiUrl}/api/collections/findByName/ocean%20%26%20data?includeDatasets=false`,
      expect.any(Object),
    );
  });
});
