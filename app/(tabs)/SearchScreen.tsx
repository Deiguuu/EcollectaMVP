// app/(tabs)/SearchScreen.tsx
import React, { useState, useMemo, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Pressable,
    Animated,
    Dimensions,
    Image,
    useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { trees, Tree as TreeType } from "../../data/trees"; // ✅ Importamos trees.ts

const { width } = Dimensions.get("window");

/* --- Tipos --- */
type TreeCardItem = {
    id: string;
    number: number;
    name: string;
    description: string;
    family: string;
    scientificName: string;
    type: string;
    rarity: string;
    image: string | null;
};

type TreeCardProps = {
    item: TreeCardItem;
    gridView: boolean;
    colors: {
        bg: string;
        text: string;
        secondary: string;
        card: string;
        border: string;
    };
    isFavorite: boolean;
    onToggleFavorite: () => void;
};

type AnimatedSearchBarProps = {
    search: string;
    setSearch: (text: string) => void;
    colors: {
        bg: string;
        text: string;
        secondary: string;
        card: string;
        border: string;
    };
};

/* --- Componente principal --- */
export default function TreedexSearchView() {
    const [search, setSearch] = useState("");
    const [sortAsc, setSortAsc] = useState(true);
    const [gridView, setGridView] = useState(false);
    const [favorites, setFavorites] = useState<string[]>([]);
    const scheme = useColorScheme();
    const isDark = scheme === "dark";

    const colors = {
        bg: isDark ? "#1C1C1E" : "#F9FAFB",
        text: isDark ? "#F9FAFB" : "#111827",
        secondary: isDark ? "#A1A1AA" : "#6B7280",
        card: isDark ? "#2C2C2E" : "#FFFFFF",
        border: isDark ? "#3A3A3C" : "#E5E7EB",
    };

    /* --- Mapear los árboles importados --- */
    const mappedTrees: TreeCardItem[] = useMemo(
        () =>
            trees.map((tree, index) => ({
                id: tree.id?.toString() || (index + 1).toString(),
                number: index + 1,
                name: tree.name || "???",
                description: tree.description || "???",
                family: tree.family || "???",
                scientificName: tree.scientificName || "???",
                type: tree.type || "???",
                rarity: tree.rarity || "???",
                image: tree.image || null,
            })),
        []
    );

    /* --- Filtrar y ordenar --- */
    const filteredTrees = useMemo(() => {
        const filtered = mappedTrees.filter((tree) =>
            tree.name.toLowerCase().includes(search.toLowerCase())
        );
        return filtered.sort((a, b) =>
            sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
        );
    }, [mappedTrees, search, sortAsc]);

    const toggleSort = () => setSortAsc(!sortAsc);
    const toggleView = () => setGridView(!gridView);

    const toggleFavorite = useCallback(
        (id: string) => {
            setFavorites((prev) =>
                prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
            );
        },
        []
    );

    const renderItem = useCallback(
        ({ item }: { item: TreeCardItem }) => (
            <TreeCard
                item={item}
                gridView={gridView}
                colors={colors}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
            />
        ),
        [gridView, colors, favorites, toggleFavorite]
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
            {/* --- Header --- */}
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>Treedex</Text>
                <Text style={[styles.subtitle, { color: colors.secondary }]}>
                    Descubre y explora árboles
                </Text>
            </View>

            {/* --- Barra de búsqueda --- */}
            <AnimatedSearchBar search={search} setSearch={setSearch} colors={colors} />

            {/* --- Toolbar --- */}
            <View style={styles.toolbar}>
                <Text style={[styles.resultsText, { color: colors.secondary }]}>
                    {filteredTrees.length} resultado{filteredTrees.length !== 1 ? "s" : ""}
                </Text>
                <View style={styles.toolbarButtons}>
                    <TouchableOpacity
                        style={[styles.sortButton, { backgroundColor: colors.border }]}
                        onPress={toggleSort}
                    >
                        <Ionicons
                            name={sortAsc ? "arrow-up" : "arrow-down"}
                            size={18}
                            color={colors.text}
                        />
                        <Text style={[styles.sortText, { color: colors.text }]}>Ordenar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.sortButton, { backgroundColor: colors.border }]}
                        onPress={toggleView}
                    >
                        <Ionicons
                            name={gridView ? "list" : "grid"}
                            size={18}
                            color={colors.text}
                        />
                        <Text style={[styles.sortText, { color: colors.text }]}>
                            {gridView ? "Lista" : "Cuadrícula"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* --- Lista de árboles --- */}
            <FlatList
                key={gridView ? "grid" : "list"}
                data={filteredTrees}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                numColumns={gridView ? 2 : 1}
                ListEmptyComponent={
                    <Text style={[styles.empty, { color: colors.secondary }]}>
                        No se encontraron árboles
                    </Text>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            />
        </SafeAreaView>
    );
}

/* --- Barra de búsqueda animada --- */
const AnimatedSearchBar: React.FC<AnimatedSearchBarProps> = React.memo(
    ({ search, setSearch, colors }) => {
        const anim = useState(new Animated.Value(1))[0];

        const onFocus = () => {
            Animated.spring(anim, { toValue: 1.02, useNativeDriver: true }).start();
        };
        const onBlur = () => {
            Animated.spring(anim, { toValue: 1, useNativeDriver: true }).start();
        };

        return (
            <Animated.View
                style={[
                    styles.searchContainer,
                    { backgroundColor: colors.border, transform: [{ scale: anim }] },
                ]}
            >
                <Ionicons name="search" size={22} color={colors.secondary} />
                <TextInput
                    placeholder="Buscar árboles..."
                    placeholderTextColor={colors.secondary}
                    value={search}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    onChangeText={setSearch}
                    style={[styles.input, { color: colors.text }]}
                />
                {search.length > 0 && (
                    <Pressable onPress={() => setSearch("")}>
                        <Ionicons name="close-circle" size={20} color={colors.secondary} />
                    </Pressable>
                )}
            </Animated.View>
        );
    }
);

/* --- Tarjeta de árbol --- */
const TreeCard: React.FC<TreeCardProps> = React.memo(
    ({ item, gridView, colors, isFavorite, onToggleFavorite }) => {
        const scaleAnim = useState(new Animated.Value(1))[0];

        const handlePressIn = () => {
            Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
        };
        const handlePressOut = () => {
            Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
        };

        return (
            <Animated.View
                style={[{ transform: [{ scale: scaleAnim }] }, gridView && { width: width / 2 - 24 }]}
            >
                <TouchableOpacity
                    style={[
                        styles.item,
                        { backgroundColor: colors.card, shadowOpacity: isFavorite ? 0.15 : 0.05 },
                        gridView && styles.gridItem,
                    ]}
                    activeOpacity={0.9}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                >
                    {/* Número y nombre */}
                    <View style={styles.itemHeader}>
                        <Text style={[styles.itemNumber, { color: colors.secondary }]}>
                            #{item.number.toString().padStart(3, "0")}
                        </Text>
                        <Text style={[styles.itemTitle, { color: colors.text }]}>{item.name}</Text>
                        <Pressable onPress={onToggleFavorite}>
                            <Ionicons
                                name={isFavorite ? "heart" : "heart-outline"}
                                size={20}
                                color={isFavorite ? "#EF4444" : colors.secondary}
                            />
                        </Pressable>
                    </View>

                    {/* Imagen del árbol */}
                    {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.treeImage} />
                    ) : (
                        <View style={[styles.treeImage, styles.placeholder]}>
                            <Text style={{ color: colors.secondary }}>???</Text>
                        </View>
                    )}

                    {/* Descripción */}
                    <Text style={[styles.itemDesc, { color: colors.secondary }]} numberOfLines={2}>
                        {item.description}
                    </Text>

                    {!gridView && (
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={colors.secondary}
                            style={styles.chevron}
                        />
                    )}
                </TouchableOpacity>
            </Animated.View>
        );
    }
);

/* --- Estilos --- */
const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: 20, paddingTop: 40 },
    header: { marginBottom: 15 },
    title: { fontSize: 28, fontWeight: "700" },
    subtitle: { fontSize: 15, marginTop: 2 },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 15,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 15,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        gap: 10,
    },
    input: { flex: 1, fontSize: 16 },
    toolbar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    resultsText: { fontSize: 14 },
    toolbarButtons: { flexDirection: "row", gap: 10 },
    sortButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
    },
    sortText: { marginLeft: 6, fontSize: 14, fontWeight: "500" },
    item: {
        borderRadius: 15,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
    },
    gridItem: { marginHorizontal: 4 },
    itemHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
    itemNumber: { fontSize: 12, fontWeight: "600" },
    itemTitle: { fontSize: 18, fontWeight: "600", flex: 1 },
    treeImage: { width: "100%", height: 120, borderRadius: 12, marginBottom: 8 },
    placeholder: { backgroundColor: "#ccc", justifyContent: "center", alignItems: "center" },
    itemDesc: { fontSize: 14 },
    chevron: { position: "absolute", right: 16, bottom: 16 },
    empty: { textAlign: "center", marginTop: 60, fontSize: 16 },
});
