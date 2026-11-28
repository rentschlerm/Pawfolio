import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Switch, Image, StyleSheet, Platform, Keyboard, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, shadow } from './theme';
import { useNav } from './nav';
import { fmtDate, toISO, parseISO, speciesEmoji, fileUri, fmtTime } from './utils';

export function Header({ title, subtitle, right, back = true }) {
  const nav = useNav();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 8 }]}>
      {back ? (
        <TouchableOpacity onPress={nav.pop} style={s.hBtn} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={C.text} />
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1, marginLeft: back ? 4 : 4 }}>
        <Text style={s.hTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={s.hSub} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function HeaderBtn({ icon, onPress, color = C.text }) {
  return (
    <TouchableOpacity onPress={onPress} style={s.hBtn} hitSlop={10}>
      <Ionicons name={icon} size={24} color={color} />
    </TouchableOpacity>
  );
}

// Keeps the focused text field visible above the keyboard (Android edge-to-edge + iOS).
function useKeepFocusedVisible(scrollRef, scrollY, extraBottom) {
  useEffect(() => {
    let kbTop = null;
    let lastInput = null;
    let timer = null;
    const ensure = () => {
      const input = TextInput.State.currentlyFocusedInput && TextInput.State.currentlyFocusedInput();
      if (!input || kbTop === null || !scrollRef.current || !input.measureInWindow) return;
      input.measureInWindow((x, y, w, h) => {
        const visibleBottom = kbTop - extraBottom.current - 16;
        const overlap = y + h - visibleBottom;
        if (overlap > 0) scrollRef.current.scrollTo({ y: scrollY.current + overlap, animated: true });
        else if (y < 90) scrollRef.current.scrollTo({ y: Math.max(0, scrollY.current - (90 - y)), animated: true });
      });
    };
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      kbTop = e.endCoordinates.screenY;
      setTimeout(ensure, Platform.OS === 'ios' ? 280 : 120);
      // Re-check when the user taps a different field while the keyboard stays open.
      clearInterval(timer);
      timer = setInterval(() => {
        const cur = TextInput.State.currentlyFocusedInput && TextInput.State.currentlyFocusedInput();
        if (cur && cur !== lastInput) {
          lastInput = cur;
          setTimeout(ensure, 60);
        }
      }, 250);
    });
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => {
      kbTop = null;
      lastInput = null;
      clearInterval(timer);
    });
    return () => {
      show.remove();
      hide.remove();
      clearInterval(timer);
    };
  }, []); // eslint-disable-line
}

export function Screen({ title, subtitle, right, back = true, children, scroll = true, footer, header }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const scrollY = useRef(0);
  const footerH = useRef(0);
  const [kbOpen, setKbOpen] = useState(false);
  useKeepFocusedVisible(scrollRef, scrollY, footerH);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setKbOpen(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setKbOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior="padding">
      {header || <Header title={title} subtitle={subtitle} right={right} back={back} />}
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }}
          scrollEventThrottle={16}
          contentContainerStyle={{ padding: 16, paddingBottom: (kbOpen ? 120 : 32) + (footer ? 0 : insets.bottom) }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
      {footer ? (
        <View onLayout={(e) => { footerH.current = e.nativeEvent.layout.height; }} style={[s.footer, { paddingBottom: kbOpen ? 10 : 12 + insets.bottom }]}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

export const Card = ({ children, style, onPress }) => {
  const Comp = onPress ? TouchableOpacity : View;
  return <Comp activeOpacity={0.8} onPress={onPress} style={[s.card, style]}>{children}</Comp>;
};

export const SectionTitle = ({ children, right }) => (
  <View style={s.secRow}>
    <Text style={s.secTitle}>{children}</Text>
    {right}
  </View>
);

export function Btn({ title, onPress, icon, kind = 'primary', small, style, disabled }) {
  const bg = kind === 'primary' ? C.primary : kind === 'danger' ? C.redSoft : kind === 'ghost' ? 'transparent' : C.soft;
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? C.red : C.primaryDark;
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.8}
      style={[s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, small && s.btnSmall, style]}
    >
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg} style={{ marginRight: title ? 6 : 0 }} /> : null}
      {title ? <Text style={[s.btnText, { color: fg }, small && { fontSize: 13 }]}>{title}</Text> : null}
    </TouchableOpacity>
  );
}

export const LinkBtn = ({ title, onPress, icon = 'add' }) => (
  <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center' }} hitSlop={8}>
    <Ionicons name={icon} size={16} color={C.primary} />
    <Text style={{ color: C.primary, fontWeight: '700', marginLeft: 2 }}>{title}</Text>
  </TouchableOpacity>
);

export function Chip({ label, active, onPress, color = C.primary, icon }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.chip, active && { backgroundColor: color, borderColor: color }]}
      activeOpacity={0.8}
    >
      {icon ? <Ionicons name={icon} size={14} color={active ? '#fff' : C.sub} style={{ marginRight: 4 }} /> : null}
      <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export const ChipRow = ({ children, wrap }) =>
  wrap ? (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>{children}</View>
  ) : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10, flexGrow: 0 }} contentContainerStyle={{ paddingRight: 16 }}>
      {children}
    </ScrollView>
  );

export const Badge = ({ text, color = C.primary, bg }) => (
  <View style={[s.badge, { backgroundColor: bg || color + '22' }]}>
    <Text style={{ color, fontSize: 11, fontWeight: '700' }}>{text}</Text>
  </View>
);

export const IconCircle = ({ icon, color = C.primary, size = 40 }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color + '1F', alignItems: 'center', justifyContent: 'center' }}>
    <Ionicons name={icon} size={size * 0.5} color={color} />
  </View>
);

export function ItemRow({ icon, color, title, sub, right, onPress, thumb }) {
  return (
    <TouchableOpacity activeOpacity={onPress ? 0.7 : 1} onPress={onPress} style={s.itemRow}>
      {thumb ? <Image source={{ uri: thumb }} style={s.thumbSm} /> : icon ? <IconCircle icon={icon} color={color} /> : null}
      <View style={{ flex: 1, marginLeft: icon || thumb ? 12 : 0 }}>
        <Text style={s.itemTitle} numberOfLines={2}>{title}</Text>
        {sub ? <Text style={s.itemSub} numberOfLines={2}>{sub}</Text> : null}
      </View>
      {right}
    </TouchableOpacity>
  );
}

export const Divider = () => <View style={{ height: 1, backgroundColor: C.border, marginVertical: 2 }} />;

export function Empty({ icon = 'paw', title, text, action, onAction }) {
  return (
    <View style={s.empty}>
      <IconCircle icon={icon} size={56} />
      <Text style={s.emptyTitle}>{title}</Text>
      {text ? <Text style={s.emptyText}>{text}</Text> : null}
      {action ? <Btn title={action} icon="add" onPress={onAction} style={{ marginTop: 12 }} /> : null}
    </View>
  );
}

export function Avatar({ pet, size = 56, ring }) {
  const uri = pet && pet.photo ? fileUri(pet.photo) : null;
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, ring && { borderWidth: 3, borderColor: C.primary }]}>
      {uri ? <Image source={{ uri }} style={{ width: size, height: size }} /> : <Text style={{ fontSize: size * 0.5 }}>{speciesEmoji(pet && pet.species)}</Text>}
    </View>
  );
}

export function InfoRow({ label, value, onPress }) {
  if (!value && value !== 0) return null;
  return (
    <TouchableOpacity disabled={!onPress} onPress={onPress} style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={[s.infoValue, onPress && { color: C.primary }]}>{String(value)}</Text>
    </TouchableOpacity>
  );
}

export function Stat({ label, value, color = C.text, icon }) {
  return (
    <View style={[s.card, { flex: 1, padding: 12, marginHorizontal: 4, marginBottom: 0 }]}>
      {icon ? <Ionicons name={icon} size={18} color={color} /> : null}
      <Text style={{ fontSize: 18, fontWeight: '800', color, marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Text style={{ fontSize: 12, color: C.sub }}>{label}</Text>
    </View>
  );
}

// ---------- form fields ----------
export const Label = ({ children, required }) => (
  <Text style={s.label}>{children}{required ? <Text style={{ color: C.red }}> *</Text> : null}</Text>
);

export function TextField({ label, value, onChange, placeholder, multiline, keyboard, required }) {
  return (
    <View style={s.field}>
      {label ? <Label required={required}>{label}</Label> : null}
      <TextInput
        value={value === undefined || value === null ? '' : String(value)}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.faint}
        multiline={multiline}
        keyboardType={keyboard || 'default'}
        style={[s.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

export function SelectField({ label, value, options, onChange, required }) {
  return (
    <View style={s.field}>
      <Label required={required}>{label}</Label>
      <ChipRow wrap>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return <Chip key={v || 'none'} label={l} active={value === v} onPress={() => onChange(v)} />;
        })}
      </ChipRow>
    </View>
  );
}

export function SwitchField({ label, value, onChange }) {
  return (
    <View style={[s.field, s.switchRow]}>
      <Text style={[s.label, { marginBottom: 0, flex: 1 }]}>{label}</Text>
      <Switch value={!!value} onValueChange={onChange} trackColor={{ true: C.primary, false: C.border }} thumbColor="#fff" />
    </View>
  );
}

export function DateField({ label, value, onChange, mode = 'date', quick, quickBase, required }) {
  const [show, setShow] = useState(false);
  const display = mode === 'time' ? (value ? fmtTime(value) : 'Set time') : value ? fmtDate(value) : 'Pick a date';
  const pickerValue = (() => {
    if (mode === 'time') {
      const d = new Date();
      if (value) {
        const [h, m] = value.split(':').map(Number);
        d.setHours(h || 0, m || 0);
      }
      return d;
    }
    return parseISO(value) || new Date();
  })();
  return (
    <View style={s.field}>
      <Label required={required}>{label}</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
        <TouchableOpacity onPress={() => setShow(true)} style={[s.input, s.dateBtn]}>
          <Ionicons name={mode === 'time' ? 'time-outline' : 'calendar-outline'} size={18} color={C.sub} />
          <Text style={{ marginLeft: 8, color: value ? C.text : C.faint, fontSize: 15 }}>{display}</Text>
        </TouchableOpacity>
        {value ? (
          <TouchableOpacity onPress={() => onChange('')} hitSlop={8} style={{ marginLeft: 8 }}>
            <Ionicons name="close-circle" size={22} color={C.faint} />
          </TouchableOpacity>
        ) : null}
      </View>
      {quick ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
          {quick.map((q) => (
            <Chip key={q.label} label={q.label} onPress={() => onChange(q.apply(quickBase))} />
          ))}
        </View>
      ) : null}
      {show ? (
        <DateTimePicker
          value={pickerValue}
          mode={mode}
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(e, d) => {
            setShow(Platform.OS === 'ios');
            if (e.type === 'dismissed' || !d) return setShow(false);
            if (mode === 'time') onChange(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
            else onChange(toISO(d));
          }}
        />
      ) : null}
      {show && Platform.OS === 'ios' ? <Btn title="Done" small kind="soft" onPress={() => setShow(false)} /> : null}
    </View>
  );
}

export const Thumb = ({ f, size = 84, onPress, onRemove }) => {
  const dim = size ? { width: size, height: size } : { width: '100%', aspectRatio: 1 };
  if (!f) return <View style={[s.thumb, dim]} />;
  return (
    <TouchableOpacity onPress={onPress} disabled={!onPress && !onRemove} activeOpacity={0.8} style={size ? { marginRight: 8, marginBottom: 8 } : { marginBottom: 8 }}>
      {f.kind === 'pdf' ? (
        <View style={[s.thumb, dim, { alignItems: 'center', justifyContent: 'center', backgroundColor: C.redSoft }]}>
          <Ionicons name="document" size={28} color={C.red} />
          <Text style={{ fontSize: 10, color: C.red, fontWeight: '700' }}>PDF</Text>
        </View>
      ) : (
        <Image source={{ uri: fileUri(f) }} style={[s.thumb, dim]} />
      )}
      {onRemove ? (
        <TouchableOpacity onPress={onRemove} style={s.thumbX} hitSlop={6}>
          <Ionicons name="close" size={14} color="#fff" />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
};

export const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 10, backgroundColor: C.bg },
  hBtn: { padding: 6 },
  hTitle: { fontSize: 22, fontWeight: '800', color: C.text },
  hSub: { fontSize: 13, color: C.sub, marginTop: 1 },
  footer: { padding: 12, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.card },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 12, ...shadow },
  secRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 8 },
  secTitle: { fontSize: 16, fontWeight: '800', color: C.text },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 18, borderRadius: 14 },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  btnText: { fontWeight: '800', fontSize: 15 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.card, marginRight: 6, marginBottom: 6 },
  chipText: { color: C.text, fontSize: 13, fontWeight: '600' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start' },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  itemTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  itemSub: { fontSize: 13, color: C.sub, marginTop: 2 },
  thumbSm: { width: 40, height: 40, borderRadius: 10, backgroundColor: C.soft },
  empty: { alignItems: 'center', padding: 28 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: C.text, marginTop: 12, textAlign: 'center' },
  emptyText: { fontSize: 14, color: C.sub, marginTop: 6, textAlign: 'center', lineHeight: 20 },
  infoRow: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  infoLabel: { width: 130, color: C.sub, fontSize: 14 },
  infoValue: { flex: 1, color: C.text, fontSize: 14, fontWeight: '600' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: C.sub, marginBottom: 6 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, color: C.text },
  dateBtn: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border },
  thumb: { borderRadius: 12, backgroundColor: C.soft },
  thumbX: { position: 'absolute', top: -6, right: -6, backgroundColor: C.red, borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
});
