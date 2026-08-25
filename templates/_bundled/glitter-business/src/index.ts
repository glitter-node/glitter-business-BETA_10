import './styles/main.css';
import { A, Button, Div, Footer, H1, H2, Header, Main, Nav, P, Span } from './components/Elements';

export { A, Button, Div, Footer, H1, H2, Header, Main, Nav, P, Span };

const registry = (window as any).G7Core?.templateEngine?.ComponentRegistry?.getInstance?.();

if (registry) {
  const metadata = (name: string) => ({ name, type: 'basic' as const });
  const components = [
    ['Div', Div],
    ['A', A],
    ['Button', Button],
    ['H1', H1],
    ['H2', H2],
    ['P', P],
    ['Span', Span],
    ['Header', Header],
    ['Nav', Nav],
    ['Main', Main],
    ['Footer', Footer],
  ] as const;

  components.forEach(([name, component]) => {
    registry.register({ component, metadata: metadata(name) });
  });
}
