import fs from 'fs';
import path from 'path';
import React from 'react';
import renderer from 'react-test-renderer';
import {transformSync} from '@babel/core';

// Runs the example component from README.md as written, against the payloads the native modules return.
const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8');
const code = readme.match(/```javascript\n([\s\S]*?)```/)[1];

const load = (shareMenu, reactView) => {
  const {code: js} = transformSync(code, {
    filename: 'readme.js',
    presets: ['module:@react-native/babel-preset'],
    babelrc: false,
    configFile: false,
  });
  const mods = {
    react: React,
    'react-native': require('react-native'),
    'react-native-share-menu': {
      __esModule: true,
      default: shareMenu,
      ShareMenuReactView: reactView,
    },
  };
  const registered = {};
  require('react-native').AppRegistry.registerComponent = (name, f) => {
    registered[name] = f();
  };
  new Function('require', 'exports', 'module', js)(
    m => mods[m] || require(m),
    {},
    {},
  );
  return registered;
};
const text = tree => JSON.stringify(tree.toJSON());

it('README: iOS initial share is shown', async () => {
  const shareMenu = {
    getInitialShare: cb =>
      cb({
        data: [{mimeType: 'text/plain', data: 'Shared text'}],
        extraData: null,
      }),
    addNewShareListener: () => ({remove() {}}),
  };
  const {Test} = load(shareMenu, {});
  let tree;
  await renderer.act(async () => {
    tree = renderer.create(React.createElement(Test));
  });
  expect(text(tree)).toContain('Shared text');
});

it('README: Android flat initial share is shown', async () => {
  const shareMenu = {
    getInitialShare: cb => cb({mimeType: 'text/plain', data: 'Hello'}),
    addNewShareListener: () => ({remove() {}}),
  };
  const {Test} = load(shareMenu, {});
  let tree;
  await renderer.act(async () => {
    tree = renderer.create(React.createElement(Test));
  });
  expect(text(tree)).toContain('Hello');
});

it('README: Android multi-share initial share shows the first item', async () => {
  const shareMenu = {
    getInitialShare: cb =>
      cb({
        mimeType: 'image/png',
        data: ['file:///a.png', 'file:///b.png'],
      }),
    addNewShareListener: () => ({remove() {}}),
  };
  const {Test} = load(shareMenu, {});
  let tree;
  await renderer.act(async () => {
    tree = renderer.create(React.createElement(Test));
  });
  expect(text(tree)).toContain('file:///a.png');
  expect(text(tree)).not.toContain('file:///b.png');
});

it('README: Share extension (iOS data()) shows the text', async () => {
  const reactView = {
    data: () =>
      Promise.resolve({data: [{mimeType: 'text/plain', data: 'Shared text'}]}),
    dismissExtension() {},
    continueInApp() {},
  };
  const {ShareMenuModuleComponent} = load({}, reactView);
  let tree;
  await renderer.act(async () => {
    tree = renderer.create(React.createElement(ShareMenuModuleComponent));
  });
  expect(text(tree)).toContain('Shared text');
});
