import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { addDays, todayString, toDateString } from "../../utils/format";
import { COLORS } from "../../theme/colors";

interface Props {
    visible: boolean;
    start: string | null; // YYYY-MM-DD
    end: string | null;
    onApply: (start: string | null, end: string | null) => void; // null/null = all dates
    onClose: () => void;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

function monthOf(dateString: string | null): { year: number; month: number } {
    const d = dateString ? new Date(`${dateString}T00:00:00`) : new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
}

// Calendar for picking one day (tap once) or a stretch of days (tap start, then end).
export default function DateRangePicker({ visible, start, end, onApply, onClose }: Props) {
    const [view, setView] = useState(monthOf(end ?? start));
    const [draftStart, setDraftStart] = useState<string | null>(start);
    const [draftEnd, setDraftEnd] = useState<string | null>(end);
    const today = todayString();

    useEffect(() => {
        if (visible) {
            setDraftStart(start);
            setDraftEnd(end);
            setView(monthOf(end ?? start));
        }
    }, [visible, start, end]);

    function pickDay(day: string) {
        if (!draftStart || draftEnd) {
            setDraftStart(day);
            setDraftEnd(null);
        } else if (day < draftStart) {
            setDraftStart(day);
        } else {
            setDraftEnd(day);
        }
    }

    function preset(days: number | "month" | "all") {
        if (days === "all") {
            onApply(null, null);
        } else if (days === "month") {
            const now = new Date();
            onApply(toDateString(new Date(now.getFullYear(), now.getMonth(), 1)), today);
        } else {
            onApply(addDays(today, -(days - 1)), today);
        }
    }

    function shiftMonth(delta: number) {
        setView(({ year, month }) => {
            const d = new Date(year, month + delta, 1);
            return { year: d.getFullYear(), month: d.getMonth() };
        });
    }

    const firstWeekday = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const cells: (string | null)[] = [
        ...Array<null>(firstWeekday).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) =>
            toDateString(new Date(view.year, view.month, i + 1))
        ),
    ];
    while (cells.length % 7 !== 0) cells.push(null);
    const canGoForward = toDateString(new Date(view.year, view.month + 1, 1)) <= today;
    const rangeEnd = draftEnd ?? draftStart;

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close calendar">
                <Pressable style={styles.sheet} onPress={() => {}}>
                    <View style={styles.presets}>
                        {([
                            ["Today", 1],
                            ["Last 7 days", 7],
                            ["Last 30 days", 30],
                            ["This month", "month"],
                            ["All dates", "all"],
                        ] as const).map(([label, value]) => (
                            <Pressable key={label} onPress={() => preset(value)} style={styles.chip}>
                                <Text style={styles.chipText}>{label}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <View style={styles.monthRow}>
                        <Pressable onPress={() => shiftMonth(-1)} hitSlop={10} accessibilityLabel="Previous month">
                            <Text style={styles.nav}>‹</Text>
                        </Pressable>
                        <Text style={styles.monthTitle}>
                            {MONTHS[view.month]} {view.year}
                        </Text>
                        <Pressable
                            onPress={() => shiftMonth(1)}
                            disabled={!canGoForward}
                            hitSlop={10}
                            accessibilityLabel="Next month"
                        >
                            <Text style={[styles.nav, !canGoForward && styles.navDisabled]}>›</Text>
                        </Pressable>
                    </View>

                    <View style={styles.grid}>
                        {WEEKDAYS.map((d, i) => (
                            <Text key={`${d}${i}`} style={[styles.cell, styles.weekday]}>{d}</Text>
                        ))}
                        {cells.map((day, i) => {
                            if (!day) return <View key={`blank${i}`} style={styles.cell} />;
                            const future = day > today;
                            const isEdge = day === draftStart || day === draftEnd;
                            const inRange =
                                draftStart !== null && rangeEnd !== null && day >= draftStart && day <= rangeEnd;
                            return (
                                <Pressable
                                    key={day}
                                    onPress={() => pickDay(day)}
                                    disabled={future}
                                    style={[styles.cell, inRange && styles.inRange, isEdge && styles.edge]}
                                    accessibilityLabel={day}
                                >
                                    <Text
                                        style={[
                                            styles.dayText,
                                            day === today && styles.todayText,
                                            isEdge && styles.edgeText,
                                            future && styles.futureText,
                                        ]}
                                    >
                                        {Number(day.slice(8))}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <Text style={styles.help}>
                        {draftStart
                            ? draftEnd
                                ? `${draftStart} to ${draftEnd}`
                                : `${draftStart} · tap another day for a range`
                            : "Tap a day, or two days for a range"}
                    </Text>

                    <View style={styles.actions}>
                        <Pressable onPress={onClose} style={styles.secondary}>
                            <Text style={styles.secondaryText}>Cancel</Text>
                        </Pressable>
                        <Pressable
                            onPress={() => onApply(draftStart, draftEnd ?? draftStart)}
                            disabled={!draftStart}
                            style={[styles.primary, !draftStart && styles.disabled]}
                        >
                            <Text style={styles.primaryText}>Apply</Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        padding: 20,
    },
    sheet: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 12 },
    presets: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    chipText: { fontSize: 13, color: COLORS.green, fontWeight: "600" },
    monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    monthTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text },
    nav: { fontSize: 28, color: COLORS.green, paddingHorizontal: 10 },
    navDisabled: { color: COLORS.border },
    grid: { flexDirection: "row", flexWrap: "wrap" },
    cell: {
        width: `${100 / 7}%`,
        aspectRatio: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    weekday: { fontSize: 12, color: COLORS.secondaryText, fontWeight: "700", textAlignVertical: "center", textAlign: "center" },
    inRange: { backgroundColor: COLORS.greenSoft },
    edge: { backgroundColor: COLORS.green, borderRadius: 999 },
    dayText: { fontSize: 15, color: COLORS.text },
    todayText: { fontWeight: "800", color: COLORS.green },
    edgeText: { color: "#FFFFFF", fontWeight: "700" },
    futureText: { color: "#C9CFD8" },
    help: { fontSize: 13, color: COLORS.secondaryText, textAlign: "center" },
    actions: { flexDirection: "row", gap: 12 },
    primary: {
        flex: 1,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
    },
    primaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
    secondary: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: "center",
    },
    secondaryText: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
    disabled: { opacity: 0.5 },
});
