import bisect, sys


def solve():
    a = list(map(int, sys.stdin.buffer.read().split()))
    if not a:
        return
    n, d = a[0], a[1]
    if len(a) < 2 + 2 * n:
        print(-1)
        return

    h = a[2:2 + n]
    v = a[2 + n:2 + 2 * n]
    xs = sorted(set(h))
    m = len(xs)

    size = 1
    while size < m:
        size <<= 1
    neg = -10**30
    seg = [neg] * (2 * size)

    def upd(i, val):
        i += size
        if val <= seg[i]:
            return
        seg[i] = val
        i >>= 1
        while i:
            seg[i] = seg[i << 1] if seg[i << 1] >= seg[i << 1 | 1] else seg[i << 1 | 1]
            i >>= 1

    def qry(l, r):
        if l > r:
            return neg
        l += size
        r += size
        res = neg
        while l <= r:
            if l & 1:
                res = seg[l] if seg[l] > res else res
                l += 1
            if not (r & 1):
                res = seg[r] if seg[r] > res else res
                r -= 1
            l >>= 1
            r >>= 1
        return res

    ans = -1
    for x, val in zip(h, v):
        l = bisect.bisect_left(xs, x - d)
        r = bisect.bisect_right(xs, x + d) - 1
        best = qry(l, r)
        cur = val if abs(x) <= d else neg
        if best != neg and best + val > cur:
            cur = best + val
        if cur != neg:
            upd(bisect.bisect_left(xs, x), cur)
            if abs(x) <= d and cur > ans:
                ans = cur

    print(ans)


if __name__ == "__main__":
    solve()