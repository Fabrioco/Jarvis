import { View } from 'react-native';

type Props = {
  children: React.ReactNode;
};

export function Screen({ children }: Props) {
  return <View className="flex-1 bg-slate-950">{children}</View>;
}
