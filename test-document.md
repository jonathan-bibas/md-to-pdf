# Markdown to PDF Test Document

This is a test document to verify the Markdown to PDF extension functionality.

## Text Formatting

This paragraph contains **bold text**, *italic text*, and `inline code`. You can also have ***bold and italic*** text together.

## Lists

### Unordered List
- First item
- Second item
  - Nested item 1
  - Nested item 2
- Third item

### Ordered List
1. First step
2. Second step
3. Third step

### Task List
- [x] Complete task
- [x] Another completed task
- [ ] Pending task
- [ ] Another pending task

## Code Blocks

Here's some JavaScript code:
5
```javascript
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // Output: 55
```

And some Python:

```python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)
```

## Blockquote

> "The best way to predict the future is to invent it."
>
> — Alan Kay

## Tables

| Feature | Status | Notes |
|---------|--------|-------|
| Basic Markdown | Done | Fully supported |
| Syntax Highlighting | Done | Using highlight.js |
| Mermaid Diagrams | Done | Client-side rendering |
| Math Equations | Done | KaTeX integration |
| Custom Themes | Done | Light and dark |

## Math Equations (KaTeX)

Inline math: The famous equation $E = mc^2$ changed physics forever.

Block math:

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

The quadratic formula:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

## Mermaid Diagrams

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B
    C --> E[End]
```

## Footnotes

Here's a statement that needs a citation[^1].

And another one with more context[^2].

[^1]: This is the first footnote with additional information.
[^2]: This is the second footnote explaining the context.

## Images

Images would be rendered here if provided with proper paths.

## Horizontal Rule

---

## Conclusion

This document tests all the major Markdown features supported by the extension. Export it to PDF to see the beautiful formatting!
