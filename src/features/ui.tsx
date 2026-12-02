import React from 'react';
import {
  View, Text, Pressable, TextInput,
  StyleSheet, ActivityIndicator, Image,
} from 'react-native';

export const C = {
  blue: '#1463E5',
  navy: '#102543',
  bg: '#F4F7FC',
  white: '#FFFFFF',
  muted: '#718099',
  border: '#E3EAF4',
  green: '#11976A',
};

export const money = (v: unknown) =>
  Number(v || 0).toLocaleString('fa-IR') + ' تومان';

export const plain = (v: unknown) =>
  String(v ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

export function Title({children}: {children: React.ReactNode}) {
  return <Text style={s.title}>{children}</Text>;
}

export function Label({children}: {children: React.ReactNode}) {
  return <Text style={s.label}>{children}</Text>;
}

export function Card({children}: {children: React.ReactNode}) {
  return <View style={s.card}>{children}</View>;
}

export function Button({title, onPress, disabled = false, secondary = false}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress}
      style={[
        s.button,
        secondary && s.secondary,
        disabled && {opacity: 0.5},
      ]}>
      <Text style={[
        s.buttonText,
        secondary && {color: C.blue},
      ]}>{title}</Text>
    </Pressable>
  );
}

export function Field({value, onChangeText, placeholder,
  numeric = false, multiline = false}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  numeric?: boolean;
  multiline?: boolean;
}) {
  return <TextInput
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    placeholderTextColor={C.muted}
    keyboardType={numeric ? 'number-pad' : 'default'}
    multiline={multiline}
    style={[s.input, multiline && {minHeight: 100}]}
  />;
}

export function Photo({url}: {url?: string}) {
  if (!url || !url.startsWith('https://')) return null;

  return <Image
    source={{uri: url}}
    style={s.photo}
    resizeMode="cover"
  />;
}

export function Loading() {
  return <ActivityIndicator size="large" color={C.blue}
    style={{margin: 30}} />;
}

export const s = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: C.navy,
    textAlign: 'right',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    lineHeight: 25,
    color: C.navy,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  card: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 16,
    gap: 10,
    marginBottom: 12,
  },
  button: {
    backgroundColor: C.blue,
    borderRadius: 14,
    padding: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  secondary: {
    backgroundColor: '#EAF2FF',
  },
  buttonText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
  input: {
    padding: 14,
    backgroundColor: C.bg,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 12,
    textAlign: 'right',
    color: C.navy,
  },
  photo: {
    width: '100%',
    height: 170,
    borderRadius: 14,
    backgroundColor: C.bg,
  },
});
