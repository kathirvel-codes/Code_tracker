// ==================== GLOBAL STATE ====================
let currentUser = null;
let problems = [];
let nextId = 1;

// Per-user data store keyed by email (simulates a database in memory)
const USER_DATA = {};

// ==================== DEMO USER ====================
const DEMO_USER = {
  name: 'Alex Johnson',
  email: 'demo@codetrack.io',
  handle: 'alexj',
  password: 'password'
};

// ==================== SEED DATA (Demo account problems) ====================
const SEED_PROBLEMS = [
  { id: 1,  num: 1,   title: 'Two Sum',                                    difficulty: 'Easy',   status: 'Solved',   tags: ['Array', 'Hash Map'],                      time: 52,  memory: 18.4, lang: 'Python',     notes: 'O(n) using hash map',              solvedAt: '2024-05-01' },
  { id: 2,  num: 2,   title: 'Add Two Numbers',                            difficulty: 'Medium', status: 'Solved',   tags: ['Linked List', 'Math'],                    time: 68,  memory: 20.1, lang: 'Python',     notes: 'Carry over approach',              solvedAt: '2024-05-03' },
  { id: 3,  num: 3,   title: 'Longest Substring Without Repeating Chars',  difficulty: 'Medium', status: 'Solved',   tags: ['Sliding Window', 'Hash Map'],             time: 45,  memory: 17.8, lang: 'Python',     notes: 'Sliding window with set',          solvedAt: '2024-05-05' },
  { id: 4,  num: 4,   title: 'Median of Two Sorted Arrays',                difficulty: 'Hard',   status: 'Solved',   tags: ['Binary Search', 'Array'],                 time: 112, memory: 22.3, lang: 'C++',        notes: 'Binary search on partition',       solvedAt: '2024-05-07' },
  { id: 5,  num: 5,   title: 'Longest Palindromic Substring',              difficulty: 'Medium', status: 'Solved',   tags: ['DP', 'String'],                           time: 89,  memory: 19.5, lang: 'Python',     notes: 'Expand around center',             solvedAt: '2024-05-09' },
  { id: 6,  num: 11,  title: 'Container With Most Water',                  difficulty: 'Medium', status: 'Solved',   tags: ['Two Pointers', 'Array'],                  time: 60,  memory: 18.9, lang: 'Python',     notes: 'Two pointer shrink',               solvedAt: '2024-05-11' },
  { id: 7,  num: 15,  title: '3Sum',                                       difficulty: 'Medium', status: 'Attempted',tags: ['Two Pointers', 'Sort', 'Array'],           time: null,memory: null, lang: 'Python',     notes: '',                                 solvedAt: null },
  { id: 8,  num: 20,  title: 'Valid Parentheses',                          difficulty: 'Easy',   status: 'Solved',   tags: ['Stack', 'String'],                        time: 28,  memory: 14.2, lang: 'JavaScript', notes: 'Stack push/pop',                   solvedAt: '2024-05-12' },
  { id: 9,  num: 21,  title: 'Merge Two Sorted Lists',                     difficulty: 'Easy',   status: 'Solved',   tags: ['Linked List', 'Recursion'],               time: 35,  memory: 15.1, lang: 'Python',     notes: 'Recursive merge',                  solvedAt: '2024-05-13' },
  { id: 10, num: 22,  title: 'Generate Parentheses',                       difficulty: 'Medium', status: 'Solved',   tags: ['Backtracking', 'String'],                 time: 40,  memory: 16.3, lang: 'Python',     notes: 'Backtrack with open/close counts', solvedAt: '2024-05-14' },
  { id: 11, num: 33,  title: 'Search in Rotated Sorted Array',             difficulty: 'Medium', status: 'Solved',   tags: ['Binary Search', 'Array'],                 time: 48,  memory: 17.2, lang: 'Python',     notes: 'Modified binary search',           solvedAt: '2024-05-15' },
  { id: 12, num: 42,  title: 'Trapping Rain Water',                        difficulty: 'Hard',   status: 'Solved',   tags: ['Two Pointers', 'DP', 'Array'],            time: 55,  memory: 18.0, lang: 'Python',     notes: 'Two-pointer approach O(n)',         solvedAt: '2024-05-17' },
  { id: 13, num: 53,  title: 'Maximum Subarray',                           difficulty: 'Medium', status: 'Solved',   tags: ['DP', 'Array'],                            time: 38,  memory: 16.8, lang: 'Python',     notes: "Kadane's algorithm",               solvedAt: '2024-05-18' },
  { id: 14, num: 56,  title: 'Merge Intervals',                            difficulty: 'Medium', status: 'Solved',   tags: ['Sort', 'Array'],                          time: 74,  memory: 20.5, lang: 'Python',     notes: 'Sort then merge overlapping',      solvedAt: '2024-05-19' },
  { id: 15, num: 70,  title: 'Climbing Stairs',                            difficulty: 'Easy',   status: 'Solved',   tags: ['DP', 'Math'],                             time: 22,  memory: 13.7, lang: 'Python',     notes: 'Fibonacci DP',                     solvedAt: '2024-05-20' },
  { id: 16, num: 76,  title: 'Minimum Window Substring',                   difficulty: 'Hard',   status: 'Attempted',tags: ['Sliding Window', 'Hash Map', 'String'],   time: null,memory: null, lang: 'Python',     notes: 'Two pointer + freq map',           solvedAt: null },
  { id: 17, num: 84,  title: 'Largest Rectangle in Histogram',             difficulty: 'Hard',   status: 'Solved',   tags: ['Stack', 'Array'],                         time: 98,  memory: 22.1, lang: 'C++',        notes: 'Monotonic stack',                  solvedAt: '2024-05-21' },
  { id: 18, num: 98,  title: 'Validate Binary Search Tree',                difficulty: 'Medium', status: 'Solved',   tags: ['Tree', 'DFS', 'BST'],                     time: 44,  memory: 17.5, lang: 'Python',     notes: 'In-order traversal check',         solvedAt: '2024-05-22' },
  { id: 19, num: 102, title: 'Binary Tree Level Order Traversal',          difficulty: 'Medium', status: 'Solved',   tags: ['Tree', 'BFS'],                            time: 39,  memory: 16.9, lang: 'Python',     notes: 'Queue-based BFS',                  solvedAt: '2024-05-23' },
  { id: 20, num: 121, title: 'Best Time to Buy and Sell Stock',            difficulty: 'Easy',   status: 'Solved',   tags: ['Array', 'DP'],                            time: 44,  memory: 17.6, lang: 'Python',     notes: 'Track min price',                  solvedAt: '2024-05-24' },
  { id: 21, num: 124, title: 'Binary Tree Maximum Path Sum',               difficulty: 'Hard',   status: 'Todo',     tags: ['Tree', 'DFS', 'DP'],                      time: null,memory: null, lang: 'Python',     notes: '',                                 solvedAt: null },
  { id: 22, num: 141, title: 'Linked List Cycle',                          difficulty: 'Easy',   status: 'Solved',   tags: ['Linked List', 'Two Pointers'],            time: 30,  memory: 14.8, lang: 'Python',     notes: 'Floyd cycle detection',            solvedAt: '2024-05-25' },
  { id: 23, num: 146, title: 'LRU Cache',                                  difficulty: 'Medium', status: 'Solved',   tags: ['Hash Map', 'Linked List', 'Design'],      time: 88,  memory: 21.2, lang: 'Python',     notes: 'OrderedDict approach',             solvedAt: '2024-05-26' },
  { id: 24, num: 200, title: 'Number of Islands',                          difficulty: 'Medium', status: 'Solved',   tags: ['DFS', 'BFS', 'Grid'],                     time: 62,  memory: 18.7, lang: 'Python',     notes: 'DFS flood fill',                   solvedAt: '2024-05-27' },
  { id: 25, num: 207, title: 'Course Schedule',                            difficulty: 'Medium', status: 'Solved',   tags: ['Graph', 'Topological Sort', 'DFS'],       time: 77,  memory: 20.3, lang: 'Python',     notes: 'Cycle detection in DAG',           solvedAt: '2024-05-28' },
  { id: 26, num: 226, title: 'Invert Binary Tree',                         difficulty: 'Easy',   status: 'Solved',   tags: ['Tree', 'DFS'],                            time: 26,  memory: 14.0, lang: 'Python',     notes: 'Simple recursive swap',            solvedAt: '2024-05-29' },
  { id: 27, num: 230, title: 'Kth Smallest Element in a BST',              difficulty: 'Medium', status: 'Attempted',tags: ['Tree', 'BST', 'DFS'],                     time: null,memory: null, lang: 'Python',     notes: 'In-order traversal',               solvedAt: null },
  { id: 28, num: 238, title: 'Product of Array Except Self',               difficulty: 'Medium', status: 'Solved',   tags: ['Array', 'Prefix Sum'],                    time: 50,  memory: 18.2, lang: 'Python',     notes: 'Left/right prefix products',       solvedAt: '2024-06-01' },
  { id: 29, num: 295, title: 'Find Median from Data Stream',               difficulty: 'Hard',   status: 'Todo',     tags: ['Heap', 'Design'],                         time: null,memory: null, lang: 'Python',     notes: '',                                 solvedAt: null },
  { id: 30, num: 322, title: 'Coin Change',                                difficulty: 'Medium', status: 'Solved',   tags: ['DP', 'BFS'],                              time: 82,  memory: 19.8, lang: 'Python',     notes: 'Bottom-up DP',                     solvedAt: '2024-06-02' },
];

// Pre-seed the demo account on page load
USER_DATA[DEMO_USER.email] = {
  problems: [...SEED_PROBLEMS],
  nextId: SEED_PROBLEMS.length + 1
};

// ==================== USER DATA HELPERS ====================
function loadUserData() {
  const data = USER_DATA[currentUser.email];
  problems = data.problems;
  nextId = data.nextId;
}

function saveUserData() {
  USER_DATA[currentUser.email] = { problems, nextId };
}
