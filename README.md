# React-price-animation

은행, 이커머스 사이트 등에서 거래가 이루어질 때, 가격이나 숫자의 변동을 사용자에게 더욱 생생하게 전달하기 위해 애니메이션 효과를 적용할 수 있습니다.
<p align="center">
  <img src="https://github.com/gangnamssal/react-price-animation/assets/110574860/f90a3c65-8fb7-41d8-858a-10d4c7672dbe" width="300px">
</p>

## Install

npm

```markdown
npm install react-price-animation
```

yarn

```markdown
yarn add react-price-animation
```

pnpm

```markdown
pnpm install react-price-animation
```

## Site
https://react-price-animation.vercel.app/?path=/docs/count--docs

## Usage

React 컴포넌트에 react-price-animation를 import하여 사용합니다.

```jsx
import { Count } from 'react-price-animation';

function App() {
  return (
    <div className='App'>
      <Count number={12345} />
    </div>
  );
}

export default App;
```

Browser ESM bundles load the animation styles automatically. If your server-rendered or CommonJS app needs to load them explicitly, import `react-price-animation/index.css` in your application's global styles entry.

## Props

- `number` : 유한한 숫자나 "123,000", "-1,234.50" 같은 숫자 문자열을 입력받습니다. 64자리를 넘는 값은 애니메이션 없이 표시합니다.
- `delay` : 각 자릿수의 애니메이션 시작 시간을 나타냅니다. 기본값은 0.15입니다.
- `height` : 숫자의 높이를 지정합니다. 높이는 최소한 글자 크기만큼이어야 합니다. 기본값은 20px입니다.
- `startDirection` : 애니메이션의 시작 방향을 지정합니다. 'left'는 왼쪽에서 시작하는 것을 의미하며, 'right'는 오른쪽에서 시작하는 것을 나타냅니다. 기본값은 'right'입니다.
- `comma` : 쉼표 표시 여부를 결정합니다. 기본값은 true입니다.
- `initialAnimation` : 첫 렌더링 시 애니메이션을 보여줄지 여부를 나타냅니다. 기본값은 true입니다.
- `other` : HTMLAttributes<HTMLDivElement> 중 컴포넌트에서 내용을 직접 생성하는 `children`과 `dangerouslySetInnerHTML`을 제외한 속성을 사용할 수 있습니다.

|      속성명      |   필수 여부    | 기본값 |           가능한 타입            |
| :--------------: | :------------: | :----: | :------------------------------: |
|      number      | required(필수) |   -    |        `number`,`string`         |
|      delay       |  option(선택)  |  0.15  |             `number`             |
|      height      |  option(선택)  |  20px  |             `string`             |
|  startDirection  |  option(선택)  | right  |          `left`,`right`          |
|      comma       |  option(선택)  |  true  |            `boolean`             |
| initialAnimation |  option(선택)  |  true  |            `boolean`             |
|      other       |  option(선택)  |   -    | `HTMLAttributes<HTMLDivElement>` |

## Example

- number 값이 문자열일 때

```jsx
import { Count } from 'react-price-animation';

function App() {
  return (
    <div className='App'>
      <Count number={'12,345'} />
    </div>
  );
}

export default App;
```

- 모든 props를 적용했을 때

```jsx
import { Count } from 'react-price-animation';

function App() {
  return (
    <div className='App'>
      <Count number={12345} delay={0.1} height={'15px'} startDirection={'left'} />
    </div>
  );
}

export default App;
```

- css 적용

```jsx
import { Count } from 'react-price-animation';

function App() {
  return (
    <div className='App'>
      <Count className={price} number={price?.toLocaleString('ko-KR')} delay={0.1} />
    </div>
  );
}

export default App;
```

- 이벤트 적용

```jsx
import { Count } from 'react-price-animation';

function App() {
  return (
    <div className='App'>
      <Count
        className={styles.price}
        number={price?.toLocaleString('ko-KR')}
        delay={0.1}
        onClick={() => console.log(123)}
      />
    </div>
  );
}

export default App;
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
