/**
 * @format
 */

import {Button, Image} from 'react-native';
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

it('renders a Clear button below the shared image label', () => {
  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(tree.root.findByType(Button).props.title).toBe('Clear');
  const json = JSON.stringify(tree.toJSON());
  expect(json.indexOf('Clear')).toBeGreaterThan(json.indexOf('Shared image:'));
  expect(json.indexOf('Clear')).toBeLessThan(json.indexOf('Shared file:'));
});

it('clears the shared type and text', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback => callback({mimeType: 'text/plain', data: 'Hello'}));

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('Hello');
  expect(JSON.stringify(tree.toJSON())).toContain('text/plain');

  renderer.act(() => tree.root.findByType(Button).props.onPress());
  expect(JSON.stringify(tree.toJSON())).not.toContain('Hello');
  expect(JSON.stringify(tree.toJSON())).not.toContain('text/plain');
});

it('clears a shared file and its extra data', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback =>
    callback({mimeType: 'application/pdf', data: 'file:///a.pdf', extraData: {from: 'iOS'}}),
  );

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(JSON.stringify(tree.toJSON())).toContain('a.pdf');
  expect(JSON.stringify(tree.toJSON())).toContain('iOS');

  renderer.act(() => tree.root.findByType(Button).props.onPress());
  expect(JSON.stringify(tree.toJSON())).not.toContain('a.pdf');
  expect(JSON.stringify(tree.toJSON())).not.toContain('iOS');
});

it('clears a shared image', () => {
  ShareMenu.getInitialShare.mockImplementationOnce(callback => callback({mimeType: 'image/png', data: 'file:///a.png'}));

  let tree;
  renderer.act(() => {
    tree = renderer.create(<App />);
  });
  expect(tree.root.findAllByType(Image)).toHaveLength(1);

  renderer.act(() => tree.root.findByType(Button).props.onPress());
  expect(tree.root.findAllByType(Image)).toHaveLength(0);
});
