import { useEffect, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, FlatList, useWindowDimensions, View } from "react-native";
import ProductCard from "@/components/ProductCard";
import { Empty, ErrorBox, Loading } from "@/components/ui";
import { getProducts } from "@/lib/api";
import { C } from "@/lib/config";
import type { Product } from "@/lib/types";

type Props = {
  params: Record<string, string | undefined>;
  header?: ReactElement;
  emptyTitle?: string;
};

/**
 * Paginated 2-column product list for a category or a search query.
 * Remounts when the params change (see the `key` below), so each query starts
 * from a clean state.
 */
export default function ProductGrid(props: Props) {
  return <Grid key={JSON.stringify(props.params)} {...props} />;
}

function Grid({ params, header, emptyTitle = "No medicines found" }: Props) {
  const { width } = useWindowDimensions();
  const cardW = (width - 16 * 2 - 12) / 2;
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);

  // Fetches a page; all state updates happen after the request settles.
  const fetchPage = (p: number) => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    return getProducts({ ...params, page: p, limit: 20 }, ctrl.signal)
      .then((res) => {
        setError("");
        setItems((prev) => (p === 1 ? res.data : [...prev, ...res.data.filter((x) => !prev.some((y) => y._id === x._id))]));
        setPage(res.page);
        setPages(res.pages);
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setError((e as Error).message);
      })
      .finally(() => {
        if (abort.current === ctrl) {
          setLoading(false);
          setMore(false);
        }
      });
  };

  useEffect(() => {
    fetchPage(1);
    return () => abort.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading && items.length === 0) return <Loading />;

  return (
    <FlatList
      data={items}
      keyExtractor={(p) => p._id}
      numColumns={2}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          {header}
          {error ? (
            <ErrorBox
              message={error}
              onRetry={() => {
                setLoading(true);
                fetchPage(1);
              }}
            />
          ) : null}
        </View>
      }
      columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
      contentContainerStyle={{ gap: 12, paddingTop: 12, paddingBottom: 30 }}
      renderItem={({ item }) => <ProductCard product={item} width={cardW} />}
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (more || loading || page >= pages) return;
        setMore(true);
        fetchPage(page + 1);
      }}
      ListEmptyComponent={!error ? <Empty icon="search-outline" title={emptyTitle} text="Try another name, or ask us on WhatsApp." /> : undefined}
      ListFooterComponent={more ? <ActivityIndicator color={C.primary} style={{ margin: 20 }} /> : undefined}
    />
  );
}
