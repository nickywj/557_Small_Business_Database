// Waste Manager (managers/owners): review logged waste, most recent first.
// Filters: employee (dropdown, left), date or date range (calendar, right), and item (search bar).
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    BackHandler,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import DateRangePicker from "../components/common/DateRangePicker";
import Dropdown from "../components/common/Dropdown";
import AppHeader from "../components/dashboard/AppHeader";
import SideMenu from "../components/dashboard/SideMenu";
import WasteProductSearch from "../components/waste/WasteProductSearch";
import { getWaste, getWasteReporters } from "../services/waste";
import type { ScreenName } from "../types/navigation";
import type { WasteProductOption, WasteRecord, WasteReporter } from "../types/waste";
import { addDays, formatMoney, formatQuantity, todayString } from "../utils/format";
import { COLORS } from "../theme/colors";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

const PAGE_SIZE = 50;

function shortDate(value: string): string {
    return new Date(`${value}T00:00:00`).toLocaleDateString([], { month: "short", day: "numeric" });
}

function dateRangeLabel(start: string | null, end: string | null): string {
    if (!start) return "All dates";
    if (!end || end === start) return shortDate(start);
    return `${shortDate(start)} – ${shortDate(end)}`;
}

function dayHeading(day: string): string {
    const today = todayString();
    if (day === today) return "Today";
    if (day === addDays(today, -1)) return "Yesterday";
    return new Date(`${day}T00:00:00`).toLocaleDateString([], {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    });
}

function timeOf(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function WasteManagerScreen({ onNavigate }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    // Filters (default: everyone, all dates, all items -> most recent waste first)
    const [reporters, setReporters] = useState<WasteReporter[]>([]);
    const [reportedBy, setReportedBy] = useState<number | null>(null);
    const [start, setStart] = useState<string | null>(null);
    const [end, setEnd] = useState<string | null>(null);
    const [product, setProduct] = useState<WasteProductOption | null>(null);
    const [calendarOpen, setCalendarOpen] = useState(false);

    // Results
    const [records, setRecords] = useState<WasteRecord[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalCost, setTotalCost] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const requestId = useRef(0); // ignore responses from outdated filters

    const filters = { start, end, reportedBy, productId: product?.id ?? null };

    const load = useCallback(async () => {
        const id = ++requestId.current;
        setLoading(true);
        setError(null);
        try {
            const page = await getWaste(
                { start, end, reportedBy, productId: product?.id ?? null },
                PAGE_SIZE,
                0
            );
            if (id !== requestId.current) return;
            setRecords(page.records);
            setTotalCount(page.total_count);
            setTotalCost(page.total_cost);
        } catch (err) {
            if (id === requestId.current) {
                setError(err instanceof Error ? err.message : "Could not load waste.");
            }
        } finally {
            if (id === requestId.current) setLoading(false);
        }
    }, [start, end, reportedBy, product?.id]);

    useEffect(() => {
        void load();
    }, [load]);

    useEffect(() => {
        getWasteReporters()
            .then(setReporters)
            .catch(() => setReporters([]));
    }, []);

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            onNavigate("dashboard");
            return true;
        });
        return () => subscription.remove();
    }, [onNavigate]);

    async function loadMore() {
        const id = requestId.current;
        setLoadingMore(true);
        try {
            const page = await getWaste(filters, PAGE_SIZE, records.length);
            if (id === requestId.current) setRecords((cur) => [...cur, ...page.records]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load more.");
        } finally {
            setLoadingMore(false);
        }
    }

    const filtersActive = reportedBy !== null || start !== null || product !== null;

    // Group the (already newest-first) records by day.
    const groups: { day: string; items: WasteRecord[]; cost: number }[] = [];
    for (const record of records) {
        const day = record.waste_date.slice(0, 10);
        const last = groups[groups.length - 1];
        if (last && last.day === day) {
            last.items.push(record);
            last.cost += record.waste_cost;
        } else {
            groups.push({ day, items: [record], cost: record.waste_cost });
        }
    }

    return (
        <View style={styles.screen}>
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl refreshing={loading && records.length > 0} onRefresh={() => void load()} />
                }
            >
                <Text style={styles.title}>Waste Manager</Text>

                {/* Employee (left) + date calendar (right) */}
                <View style={styles.filterRow}>
                    <Dropdown
                        style={styles.flex}
                        value={reportedBy}
                        options={[
                            { value: null, label: "All employees" },
                            ...reporters.map((r) => ({ value: r.id, label: r.name })),
                        ]}
                        onChange={setReportedBy}
                        accessibilityLabel="Filter by employee"
                    />
                    <Pressable
                        onPress={() => setCalendarOpen(true)}
                        style={[styles.dateButton, start !== null && styles.dateButtonActive]}
                        accessibilityRole="button"
                        accessibilityLabel={`Filter by date, currently ${dateRangeLabel(start, end)}`}
                    >
                        <Text style={styles.calendarIcon}>📅</Text>
                        <Text
                            style={[styles.dateText, start !== null && styles.dateTextActive]}
                            numberOfLines={1}
                        >
                            {dateRangeLabel(start, end)}
                        </Text>
                    </Pressable>
                </View>

                {/* Item filter */}
                <WasteProductSearch
                    selected={product}
                    onSelect={setProduct}
                    placeholder="Filter by item"
                    clearLabel="Clear"
                />

                <View style={styles.summaryRow}>
                    <Text style={styles.summary}>
                        {totalCount} entr{totalCount === 1 ? "y" : "ies"} · {formatMoney(totalCost)} wasted
                    </Text>
                    {filtersActive && (
                        <Pressable
                            onPress={() => {
                                setReportedBy(null);
                                setStart(null);
                                setEnd(null);
                                setProduct(null);
                            }}
                            hitSlop={8}
                        >
                            <Text style={styles.link}>Clear filters</Text>
                        </Pressable>
                    )}
                </View>

                {error && <Text style={styles.errorText}>{error}</Text>}

                {loading && records.length === 0 ? (
                    <ActivityIndicator color={COLORS.green} style={styles.status} />
                ) : !error && records.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>
                            {filtersActive ? "No waste matches these filters." : "No waste has been logged yet."}
                        </Text>
                    </View>
                ) : (
                    groups.map((group) => (
                        <View key={group.day} style={styles.group}>
                            <View style={styles.groupHeader}>
                                <Text style={styles.groupTitle}>{dayHeading(group.day)}</Text>
                                <Text style={styles.groupCost}>{formatMoney(group.cost)}</Text>
                            </View>
                            {group.items.map((r, index) => (
                                <View key={r.waste_id} style={[styles.record, index > 0 && styles.recordDivider]}>
                                    <View style={styles.recordTop}>
                                        <Text style={styles.product} numberOfLines={1}>{r.product_name}</Text>
                                        <Text style={styles.qty}>{formatQuantity(r.quantity_wasted, r.unit)}</Text>
                                    </View>
                                    <Text style={styles.meta}>
                                        {r.reported_by_name} · {timeOf(r.waste_date)} · {r.waste_reason}
                                    </Text>
                                    <Text style={styles.meta}>
                                        {formatMoney(r.waste_cost)}
                                        {r.notes ? ` · ${r.notes}` : ""}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ))
                )}

                {records.length < totalCount && (
                    <Pressable
                        onPress={() => void loadMore()}
                        disabled={loadingMore}
                        style={styles.moreButton}
                        accessibilityRole="button"
                    >
                        {loadingMore ? (
                            <ActivityIndicator color={COLORS.green} />
                        ) : (
                            <Text style={styles.link}>Load more ({totalCount - records.length} left)</Text>
                        )}
                    </Pressable>
                )}
            </ScrollView>

            <DateRangePicker
                visible={calendarOpen}
                start={start}
                end={end}
                onApply={(s, e) => {
                    setStart(s);
                    setEnd(e);
                    setCalendarOpen(false);
                }}
                onClose={() => setCalendarOpen(false)}
            />

            <SideMenu visible={menuOpen} onClose={closeMenu} currentScreen="wasteManager" onNavigate={onNavigate} />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    flex: { flex: 1 },
    content: { padding: 16, gap: 12, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: "700", color: COLORS.text },
    filterRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    dateButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        maxWidth: 170,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: COLORS.field,
    },
    dateButtonActive: { borderColor: COLORS.green, backgroundColor: COLORS.greenSoft },
    calendarIcon: { fontSize: 16 },
    dateText: { fontSize: 15, color: COLORS.text, flexShrink: 1 },
    dateTextActive: { color: COLORS.green, fontWeight: "700" },
    summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    summary: { fontSize: 15, fontWeight: "600", color: COLORS.text },
    link: { color: COLORS.green, fontSize: 15, fontWeight: "600" },
    errorText: { color: COLORS.danger, fontSize: 14 },
    status: { paddingVertical: 24 },
    emptyBox: {
        borderRadius: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.borderStrong,
        padding: 24,
        alignItems: "center",
    },
    emptyText: { fontSize: 15, color: COLORS.secondaryText },
    group: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: "hidden",
    },
    groupHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: COLORS.surfaceAlt,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: COLORS.border,
    },
    groupTitle: { fontSize: 15, fontWeight: "700", color: COLORS.text },
    groupCost: { fontSize: 15, fontWeight: "700", color: COLORS.danger },
    record: { paddingHorizontal: 14, paddingVertical: 12, gap: 2 },
    recordDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
    recordTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
    product: { flex: 1, fontSize: 16, fontWeight: "600", color: COLORS.text },
    qty: { fontSize: 15, fontWeight: "700", color: COLORS.danger },
    meta: { fontSize: 13, color: COLORS.secondaryText },
    moreButton: { alignItems: "center", paddingVertical: 14 },
});
