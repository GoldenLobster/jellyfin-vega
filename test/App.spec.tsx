import 'react-native';
import {fireEvent, render, waitFor} from '@testing-library/react-native';
import * as React from 'react';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('@amazon-devices/webview', () => {
  const ReactLocal = require('react');
  const {View} = require('react-native');
  const MockWebView = ReactLocal.forwardRef((_props: any, _ref: any) => ReactLocal.createElement(View, {testID: 'mock-vega-webview'}));
  return {
    __esModule: true,
    default: MockWebView,
  };
});

const {App} = require('../src/App');
const {SetupScreen} = require('../src/screens/SetupScreen');

describe('Jellyfin TV shell', () => {
  it('renders the first-run setup screen when no session is saved', async () => {
    const screen = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Connect your server')).toBeTruthy();
    });

    expect(screen.getByPlaceholderText('http://192.168.1.20:8096')).toBeTruthy();
  });

  it('normalizes TV keyboard punctuation in the server address field', () => {
    const onChangeValues = jest.fn();
    const screen = render(
      <SetupScreen
        initialValues={{serverUrl: ''}}
        onSubmit={jest.fn()}
        onChangeValues={onChangeValues}
        isSubmitting={false}
      />,
    );

    fireEvent.changeText(screen.getByPlaceholderText('http://192.168.1.20:8096'), 'httpColon192Period168Period1Period20Slashstream');

    expect(onChangeValues).toHaveBeenLastCalledWith({
      serverUrl: 'http:192.168.1.20/stream',
    });
  });
});
