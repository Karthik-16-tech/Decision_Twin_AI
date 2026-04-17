import sys


def solve() -> None:
    data = list(map(int, sys.stdin.buffer.read().split()))
    if not data:
        return

    n = data[0]
    if n <= 0:
        print(0)
        return

    if len(data) < 1 + 2 * n:
        # Defensive guard for incomplete input.
        print(-1)
        return

    h = data[1:1 + n]
    c = data[1 + n:1 + 2 * n]

    INF = 10**30

    # States at current period:
    # dp_h: ends with Heat
    # dp_c: ends with Cool
    # dp_i1: ends with 1 consecutive Idle
    # dp_i2: ends with 2 consecutive Idle
    dp_h = h[0]
    dp_c = c[0]
    dp_i1 = 0
    dp_i2 = INF

    for i in range(1, n):
        new_h = h[i] + min(dp_h, dp_i1, dp_i2)   # cannot come directly from Cool
        new_c = c[i] + min(dp_c, dp_i1, dp_i2)   # cannot come directly from Heat
        new_i1 = min(dp_h, dp_c)                 # Idle after active mode
        new_i2 = dp_i1                           # second consecutive Idle

        dp_h, dp_c, dp_i1, dp_i2 = new_h, new_c, new_i1, new_i2

    print(min(dp_h, dp_c, dp_i1, dp_i2))


if __name__ == "__main__":
    solve()