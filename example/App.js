/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 * @flow strict-local
 */
import React, {useState, useEffect, useCallback} from 'react';
import {StyleSheet, Text, View, Image} from 'react-native';
import ShareMenu from 'react-native-share-menu';

type SharedItem = {
  mimeType: string,
  data: string,
};

type SharePayload = {
  mimeType?: string,
  data: string | null | Array<?SharedItem> | Array<string>,
  extraData?: {[string]: mixed},
};

const toSharedItems = (item: SharePayload): Array<SharedItem> => {
  const {mimeType, data} = item;
  if (Array.isArray(data)) {
    if (typeof mimeType === 'string') {
      return data
        .filter(uri => typeof uri === 'string')
        .map(uri => ({mimeType, data: uri}));
    }
    return data.filter(
      entry => entry != null && typeof entry.mimeType === 'string',
    );
  }
  return typeof mimeType === 'string' ? [{mimeType, data}] : [];
};

const App: () => React$Node = () => {
  const [sharedItems, setSharedItems] = useState<Array<SharedItem>>([]);
  const [sharedExtraData, setSharedExtraData] = useState(null);

  const handleShare = useCallback((item: ?SharePayload) => {
    if (!item) {
      return;
    }

    const items = toSharedItems(item);
    if (items.length === 0) {
      return;
    }

    setSharedItems(items);
    setSharedExtraData(item.extraData);
  }, []);

  useEffect(() => {
    ShareMenu.getInitialShare(handleShare);
  }, [handleShare]);

  useEffect(() => {
    const listener = ShareMenu.addNewShareListener(handleShare);

    return () => {
      listener.remove();
    };
  }, [handleShare]);

  const first = sharedItems[0] || {mimeType: '', data: ''};
  const firstImage = sharedItems.find(i => i.mimeType.startsWith('image/'));

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>React Native Share Menu</Text>
      <Text style={styles.instructions}>
        {`Shared items (${sharedItems.length})`}
      </Text>
      {sharedItems.map((sharedItem, index) => (
        <View key={index} testID="shared-item">
          <Text style={styles.instructions}>
            {sharedItem.mimeType}: {sharedItem.data}
          </Text>
        </View>
      ))}
      <Text style={styles.instructions}>Shared type: {first.mimeType}</Text>
      <Text style={styles.instructions}>
        Shared text: {first.mimeType === 'text/plain' ? first.data : ''}
      </Text>
      <Text style={styles.instructions}>Shared image:</Text>
      {firstImage && (
        <Image
          style={styles.image}
          source={{uri: firstImage.data}}
          resizeMode="contain"
        />
      )}
      <Text style={styles.instructions}>
        Shared file:{' '}
        {first.mimeType !== 'text/plain' && !first.mimeType.startsWith('image/')
          ? first.data
          : ''}
      </Text>
      <Text style={styles.instructions}>
        Extra data: {sharedExtraData ? JSON.stringify(sharedExtraData) : ''}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  welcome: {
    fontSize: 20,
    textAlign: 'center',
    margin: 10,
  },
  instructions: {
    textAlign: 'center',
    color: '#333333',
    marginBottom: 5,
  },
  image: {
    width: '100%',
    height: 200,
  },
});

export default App;
