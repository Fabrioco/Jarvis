import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
  /** Por padrão aplica o recorte superior e inferior do aparelho. */
  top?: boolean;
  bottom?: boolean;
};

export function Screen({ children, top = true, bottom = true }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-slate-950"
      style={{
        paddingTop: top ? insets.top : 0,
        paddingBottom: bottom ? insets.bottom : 0,
      }}
    >
      {children}
    </View>
  );
}
