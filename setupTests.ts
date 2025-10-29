import { vi, expect } from 'vitest';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

window.HTMLElement.prototype.scrollIntoView = vi.fn();
