import React, {useEffect, useState} from 'react';
import {
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Alert,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Voice from '@react-native-voice/voice';

interface Product {
  id: string;
  name: string;
  model: string;
  price: number;
}

interface CartItem extends Product {
  quantity: number;
}

const products: Product[] = [
  {id: '1', name: 'Brake Pad', model: 'BP100', price: 1200},
  {id: '2', name: 'Oil Filter', model: 'OF200', price: 800},
  {id: '3', name: 'Clutch Plate', model: 'CP300', price: 2500},
];

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<CartItem[][]>([]);
  const [spokenText, setSpokenText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);

  useEffect(() => {
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    requestPermission();

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const requestPermission = async (): Promise<void> => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );
    }
  };

  const startListening = async (): Promise<void> => {
    try {
      setIsListening(true);
      await Voice.start('en-US');
    } catch (e) {
      console.log(e);
    }
  };

  const stopListening = async (): Promise<void> => {
    try {
      await Voice.stop();
      setIsListening(false);
    } catch (e) {
      console.log(e);
    }
  };

  const onSpeechResults = async (event: any): Promise<void> => {
    const text = event.value[0].toLowerCase();
    setSpokenText(text);
    await Voice.stop();
    setIsListening(false);
    processCommand(text);
  };

  const onSpeechError = (): void => {
    setIsListening(false);
  };

  const processCommand = (text: string): void => {
    if (text.includes('add')) handleAdd(text);
    else if (text.includes('remove')) handleRemove(text);
    else if (text.includes('place order')) handlePlaceOrder();
    else if (text.includes('show my ordered items')) showOrders();
  };

  const extractQuantity = (text: string): number => {
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 1;
  };

  const findProductFromText = (text: string): Product | undefined =>
    products.find(
      p =>
        text.includes(p.name.toLowerCase()) ||
        text.includes(p.model.toLowerCase()),
    );

  const handleAdd = (text: string): void => {
    const quantity = extractQuantity(text);
    const product = findProductFromText(text);

    if (!product) {
      Alert.alert('Product not found');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.id === product.id
            ? {...i, quantity: i.quantity + quantity}
            : i,
        );
      }
      return [...prev, {...product, quantity}];
    });
  };

  const handleRemove = (text: string): void => {
    const quantity = extractQuantity(text);
    const product = findProductFromText(text);
    if (!product) return;

    setCart(prev =>
      prev
        .map(i =>
          i.id === product.id
            ? {...i, quantity: i.quantity - quantity}
            : i,
        )
        .filter(i => i.quantity > 0),
    );
  };

  const handlePlaceOrder = (): void => {
    if (cart.length === 0) {
      Alert.alert('Cart is empty');
      return;
    }
    setOrders(prev => [...prev, cart]);
    setCart([]);
    Alert.alert('Order placed successfully!');
  };

  const showOrders = (): void => {
    if (orders.length === 0) {
      Alert.alert('No orders yet');
      return;
    }

    const summary = orders
      .map(
        (order, index) =>
          `Order ${index + 1}:\n` +
          order.map(i => `${i.name} x${i.quantity}`).join('\n'),
      )
      .join('\n\n');

    Alert.alert('Orders', summary);
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Voice Ordering POC</Text>
      <Text style={styles.spoken}>Spoken: {spokenText}</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={isListening ? stopListening : startListening}>
        <Text style={styles.buttonText}>
          {isListening ? 'Stop Listening' : 'Start Listening'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.section}>Products</Text>

      <FlatList
        data={products}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <Text>
            {item.name} ({item.model}) - ₹{item.price}
          </Text>
        )}
      />

      <Text style={styles.section}>Cart</Text>

      <ScrollView>
        {cart.map(item => (
          <Text key={item.id}>
            {item.name} x{item.quantity}
          </Text>
        ))}
      </ScrollView>

      <Text style={styles.total}>Total: ₹{total}</Text>
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {flex: 1, padding: 20},
  title: {fontSize: 22, fontWeight: 'bold'},
  spoken: {marginVertical: 10},
  section: {fontSize: 18, marginTop: 20},
  button: {
    backgroundColor: 'blue',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
  },
  buttonText: {color: 'white', textAlign: 'center'},
  total: {fontSize: 18, marginTop: 10},
});