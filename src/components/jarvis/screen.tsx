import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
  /** Por padrão aplica o recorte superior e inferior do aparelho. */
  top?: boolean;
  bottom?: boolean;
  className?: string;
};

export function Screen({ children, top = true, bottom = true, className }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={`flex-1 bg-bg ${className ?? ''}`}
      style={{
        paddingTop: top ? insets.top : 0,
        paddingBottom: bottom ? insets.bottom : 0,
      }}
    >
      {children}
    </View>
  );
}
