import { View } from 'react-native';

type Props = {
  color: string;
  size?: number;
};

/** Indicador circular estático usado nos status. */
export function Dot({ color, size = 6 }: Props) {
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }}
    />
  );
}
