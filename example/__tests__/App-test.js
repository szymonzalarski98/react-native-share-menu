/**
 * @format
 */

import 'react-native';
import React from 'react';
import App from '../App';
import ShareMenu from 'react-native-share-menu';

// Note: test renderer must be required after react-native.
import renderer from 'react-test-renderer';

jest.mock('react-native-share-menu', () => ({
  getInitialShare: jest.fn(),
  addNewShareListener: jest.fn(() => ({remove: jest.fn()})),
}));

it('renders correctly', () => {
  renderer.act(() => {
    renderer.create(<App />);
  });
  expect(ShareMenu.getInitialShare).toHaveBeenCalled();
  expect(ShareMenu.addNewShareListener).toHaveBeenCalled();
});

it('displays an initial text share and removes its listener', () => {
  const remove = jest.fn();
  ShareMenu.getInitialShare.mockImplementationOnce(callback => callback({mimeType: 'text/plain', data: 'Hello'}));
  ShareMenu.addNewShareListener.mockReturnValueOnce({remove});

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Hello');

  renderer.act(() => tree.unmount());
  expect(remove).toHaveBeenCalled();
});

it('ignores an empty iOS share on startup', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback => callback({data: null}));

  renderer.act(() => {
    renderer.create(<App />);
  });
});

it('displays an iOS share and its extra data', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback =>
    callback({data: [{mimeType: 'text/plain', data: 'Shared from iOS'}], extraData: {hello: 'world'}}),
  );

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Shared from iOS');
  expect(JSON.stringify(tree.toJSON())).toContain('hello');
});

const sharedItemRows = tree =>
  tree.root.findAll(
    n => n.props.testID === 'shared-item' && typeof n.type === 'string',
  );

it('shows an empty shared items list at launch', () => {
  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Shared items (0)');
  expect(sharedItemRows(tree)).toHaveLength(0);
});

it('shows every item of an iOS share', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback =>
    callback({
      data: [
        {mimeType: 'text/plain', data: 'one'},
        {mimeType: 'text/plain', data: 'two'},
      ],
    }),
  );

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  const output = JSON.stringify(tree.toJSON());
  expect(output).toContain('Shared items (2)');
  expect(output).toContain('one');
  expect(output).toContain('two');
  expect(sharedItemRows(tree)).toHaveLength(2);
});

it('shows one row per URI of an Android multi-share', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback =>
    callback({mimeType: 'image/jpeg', data: ['a', 'b']}),
  );

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Shared items (2)');
  expect(sharedItemRows(tree)).toHaveLength(2);
});

it('previews the first image item even when a text item comes first', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback =>
    callback({
      data: [
        {mimeType: 'text/plain', data: 'caption'},
        {mimeType: 'image/png', data: 'file:///photo.png'},
      ],
    }),
  );

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  const images = tree.root.findAll(n => n.type === 'Image');
  expect(images).toHaveLength(1);
  expect(images[0].props.source).toEqual({uri: 'file:///photo.png'});
});
