def greenhouse_control(N, H, C):
    INF = float('inf')
    
    # dp[last_active][idle_count] = minimum cost
    # last_active: 0=Heat, 1=Cool
    # idle_count: 0, 1, 2 consecutive idles
    
    dp = {}
    dp[(0, 0)] = H[0]
    dp[(1, 0)] = C[0]
    
    for i in range(1, N):
        new_dp = {}
        
        if (0, 0) in dp:
            cost = dp[(0, 0)]
            key = (0, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + H[i])
            key = (0, 1)
            new_dp[key] = min(new_dp.get(key, INF), cost + 0)
        
        if (1, 0) in dp:
            cost = dp[(1, 0)]
            key = (1, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + C[i])
            key = (1, 1)
            new_dp[key] = min(new_dp.get(key, INF), cost + 0)
        
        if (0, 1) in dp:
            cost = dp[(0, 1)]
            key = (0, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + H[i])
            key = (1, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + C[i])
            key = (0, 2)
            new_dp[key] = min(new_dp.get(key, INF), cost + 0)
        
        if (1, 1) in dp:
            cost = dp[(1, 1)]
            key = (1, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + C[i])
            key = (0, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + H[i])
            key = (1, 2)
            new_dp[key] = min(new_dp.get(key, INF), cost + 0)
        
        if (0, 2) in dp:
            cost = dp[(0, 2)]
            key = (0, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + H[i])
            key = (1, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + C[i])
        
        if (1, 2) in dp:
            cost = dp[(1, 2)]
            key = (0, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + H[i])
            key = (1, 0)
            new_dp[key] = min(new_dp.get(key, INF), cost + C[i])
        
        dp = new_dp
    
    return min(dp.values()) if dp else 0

N = int(input())
H = []
for _ in range(N):
    H.append(int(input()))
C = []
for _ in range(N):
    C.append(int(input()))

result = greenhouse_control(N, H, C)
print(result)
