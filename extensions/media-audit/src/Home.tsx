import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { useState, useEffect } from 'preact/hooks';

interface Product {
  id: string;
  numericId: string;
  title: string;
  imageCount: number;
}

const QUERY = `
  query GetProducts($cursor: String) {
    products(first: 250, after: $cursor) {
      nodes {
        id
        title
        media(first: 20) {
          nodes {
            mediaContentType
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

async function fetchAllProducts(): Promise<Product[]> {
  let all: Product[] = [];
  let cursor: string | null = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const res = await fetch('shopify:admin/api/graphql.json', {
      method: 'POST',
      body: JSON.stringify({ query: QUERY, variables: { cursor } })
    });
    const json = await res.json();
    if (!res.ok || json.errors || !json.data?.products) {
      throw new Error(json.errors?.[0]?.message ?? `GraphQL error (HTTP ${res.status})`);
    }
    const { nodes, pageInfo } = json.data.products;

    all = all.concat(
      nodes.map((p: any) => ({
        id: p.id,
        numericId: p.id.split('/').pop() ?? '',
        title: p.title,
        imageCount: p.media.nodes.filter(
          (m: any) => m.mediaContentType === 'IMAGE'
        ).length
      }))
    );

    hasNextPage = pageInfo.hasNextPage;
    cursor = pageInfo.endCursor;
  }

  return all;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [threshold, setThreshold] = useState('2');

  useEffect(() => {
    fetchAllProducts()
      .then(p => { setProducts(p); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const min = parseInt(threshold, 10);
  const flagged: Product[] = products
    .filter(p => p.imageCount < min)
    .sort((a, b) => a.imageCount - b.imageCount);

  return (
    <s-page heading="Media Audit">
      <s-section heading="Settings">
        <s-stack direction="inline" gap="base" alignItems="center">
          <s-select
            label="Minimum image threshold"
            name="threshold"
            value={threshold}
            onChange={(e: any) => setThreshold(e.target.value)}
          >
            <s-option value="1">1</s-option>
            <s-option value="2">2</s-option>
            <s-option value="3">3</s-option>
            <s-option value="4">4</s-option>
            <s-option value="5">5</s-option>
          </s-select>
        </s-stack>
      </s-section>

      <s-section heading={`Products below threshold (${loading ? '...' : flagged.length})`}>
        {loading ? (
          <s-spinner size="base" accessibilityLabel="Scanning catalog"></s-spinner>
        ) : error ? (
          <s-banner tone="critical">{error}</s-banner>
        ) : flagged.length === 0 ? (
          <s-banner tone="success">
            All products meet the minimum image requirement.
          </s-banner>
        ) : (
          <>
            <s-banner tone="warning">
              {flagged.length} product{flagged.length !== 1 ? 's' : ''} have fewer than {threshold} image{min !== 1 ? 's' : ''}.
            </s-banner>
            <s-table variant="auto">
              <s-table-header-row>
                <s-table-header listSlot="primary">Product</s-table-header>
                <s-table-header listSlot="labeled">Images</s-table-header>
                <s-table-header listSlot="labeled">Action</s-table-header>
              </s-table-header-row>
              <s-table-body>
                {flagged.map(p => (
                  <s-table-row key={p.id}>
                    <s-table-cell>{p.title}</s-table-cell>
                    <s-table-cell>{p.imageCount}</s-table-cell>
                    <s-table-cell>
                      <s-link href={`shopify:admin/products/${p.numericId}/media`}>
                        Add media
                      </s-link>
                    </s-table-cell>
                  </s-table-row>
                ))}
              </s-table-body>
            </s-table>
          </>
        )}
      </s-section>
    </s-page>
  );
}

export default async function() {
  render(<App />, document.body);
}