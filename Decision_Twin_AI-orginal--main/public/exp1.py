class SegmentTree:
    def __init__(self, n):
        self.n = n
        self.tree = [0] * (4 * n)
    
    def update(self, node, start, end, idx, val):
        if start == end:
            self.tree[node] = max(self.tree[node], val)
        else:
            mid = (start + end) // 2
            if idx <= mid:
                self.update(2*node, start, mid, idx, val)
            else:
                self.update(2*node+1, mid+1, end, idx, val)
            self.tree[node] = max(self.tree[2*node], self.tree[2*node+1])
    
    def query(self, node, start, end, l, r):
        if r < start or l > end:
            return 0
        if l <= start and end <= r:
            return self.tree[node]
        mid = (start + end) // 2
        return max(self.query(2*node, start, mid, l, r),
                   self.query(2*node+1, mid+1, end, l, r))

def max_stability(N, D, H, V):
    coords = sorted(set(H))
    coord_map = {v: i for i, v in enumerate(coords)}
    
    st = SegmentTree(len(coords))
    ans = 0
    
    for i in range(N):
        if abs(H[i]) <= D:
            curr_max = V[i]
        else:
            curr_max = -1
        
        left_bound = H[i] - D
        right_bound = H[i] + D
        
        left_idx = next((j for j, c in enumerate(coords) if c >= left_bound), len(coords))
        right_idx = next((j for j, c in enumerate(coords) if c > right_bound), len(coords)) - 1
        
        if left_idx <= right_idx:
            range_max = st.query(1, 0, len(coords)-1, left_idx, right_idx)
            if range_max > 0:
                curr_max = max(curr_max, range_max + V[i])
        
        if curr_max != -1:
            st.update(1, 0, len(coords)-1, coord_map[H[i]], curr_max)
            if abs(H[i]) <= D:
                ans = max(ans, curr_max)
    
    return ans


N = int(input())
D = int(input())

H = []
for _ in range(N):
    H.append(int(input()))

V = []
for _ in range(N):
    V.append(int(input()))

result = max_stability(N, D, H, V)
print(result)