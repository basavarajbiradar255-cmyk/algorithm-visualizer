/**
 * Predefined Algorithm Examples with Multi-Language Code
 * Exports:
 * - EXAMPLES: working bubble-sort and recursion examples for Python, JS, TS, Java, C++, Go, Rust, C#, Ruby, SQL
 * - ALGORITHM_EXAMPLES: catalog of interactive algorithm categories (Sorting, Searching, Two Pointers, Trees, DP)
 * - DEFAULT_EXAMPLE: default loaded algorithm
 */

export const EXAMPLES = {
  python: {
    name: '🐍 Python 3',
    languageId: 71,
    code: `# Bubble Sort & Recursive Fibonacci with Memoization
def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

numbers = [64, 34, 25, 12, 22, 11, 90]
sorted_arr = bubble_sort(numbers)
fib_val = fib(6)
print(f"Sorted array: {sorted_arr}")
print(f"Fibonacci(6): {fib_val}")
`
  },
  javascript: {
    name: '🟨 JavaScript (Node.js)',
    languageId: 63,
    code: `// Bubble Sort in JavaScript
function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}

const numbers = [64, 34, 25, 12, 22, 11, 90];
const sorted = bubbleSort(numbers);
console.log("Sorted array:", sorted);
`
  },
  typescript: {
    name: '🟦 TypeScript',
    languageId: 94,
    code: `// Bubble Sort in TypeScript
function bubbleSort(arr: number[]): number[] {
  const n: number = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        const temp: number = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}

const numbers: number[] = [64, 34, 25, 12, 22, 11, 90];
const result: number[] = bubbleSort(numbers);
console.log("Sorted:", result);
`
  },
  java: {
    name: '☕ Java',
    languageId: 62,
    code: `// Bubble Sort in Java
public class Main {
    public static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }

    public static void main(String[] args) {
        int[] numbers = {64, 34, 25, 12, 22, 11, 90};
        bubbleSort(numbers);
        for (int num : numbers) {
            System.out.print(num + " ");
        }
        System.out.println();
    }
}
`
  },
  cpp: {
    name: '⚙️ C++',
    languageId: 54,
    code: `// Bubble Sort in C++
#include <iostream>
#include <vector>

void bubbleSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                std::swap(arr[j], arr[j + 1]);
            }
        }
    }
}

int main() {
    std::vector<int> numbers = {64, 34, 25, 12, 22, 11, 90};
    bubbleSort(numbers);
    for (int x : numbers) {
        std::cout << x << " ";
    }
    std::cout << "\\n";
    return 0;
}
`
  },
  go: {
    name: '🐹 Go',
    languageId: 60,
    code: `// Bubble Sort in Go
package main

import "fmt"

func bubbleSort(arr []int) []int {
    n := len(arr)
    for i := 0; i < n-1; i++ {
        for j := 0; j < n-i-1; j++ {
            if arr[j] > arr[j+1] {
                arr[j], arr[j+1] = arr[j+1], arr[j]
            }
        }
    }
    return arr
}

func main() {
    numbers := []int{64, 34, 25, 12, 22, 11, 90}
    sorted := bubbleSort(numbers)
    fmt.Println("Sorted array:", sorted)
}
`
  },
  rust: {
    name: '🦀 Rust',
    languageId: 73,
    code: `// Bubble Sort in Rust
fn bubble_sort(arr: &mut [i32]) {
    let n = arr.len();
    for i in 0..n {
        for j in 0..n - i - 1 {
            if arr[j] > arr[j + 1] {
                arr.swap(j, j + 1);
            }
        }
    }
}

fn main() {
    let mut numbers = [64, 34, 25, 12, 22, 11, 90];
    bubble_sort(&mut numbers);
    println!("Sorted array: {:?}", numbers);
}
`
  },
  csharp: {
    name: '🟣 C#',
    languageId: 83,
    code: `// Bubble Sort in C#
using System;

public class Program {
    public static void BubbleSort(int[] arr) {
        int n = arr.Length;
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }

    public static void Main() {
        int[] numbers = { 64, 34, 25, 12, 22, 11, 90 };
        BubbleSort(numbers);
        Console.WriteLine(string.Join(", ", numbers));
    }
}
`
  },
  ruby: {
    name: '💎 Ruby',
    languageId: 72,
    code: `# Bubble Sort in Ruby
def bubble_sort(arr)
  n = arr.length
  (0...n - 1).each do |i|
    (0...n - i - 1).each do |j|
      if arr[j] > arr[j + 1]
        arr[j], arr[j + 1] = arr[j + 1], arr[j]
      end
    end
  end
  arr
end

numbers = [64, 34, 25, 12, 22, 11, 90]
sorted = bubble_sort(numbers)
puts "Sorted array: #{sorted.inspect}"
`
  },
  sql: {
    name: '🗄️ SQL',
    languageId: 82,
    code: `-- Bubble Sort / Order By in SQL
CREATE TABLE numbers (id INTEGER PRIMARY KEY, val INTEGER);
INSERT INTO numbers (val) VALUES (64), (34), (25), (12), (22), (11), (90);

-- Retrieve numbers in sorted order
SELECT val FROM numbers ORDER BY val ASC;
`
  }
};

export const ALGORITHM_EXAMPLES = [
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    category: 'Sorting',
    difficulty: 'Easy',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    timeComplexity: 'O(N²)',
    spaceComplexity: 'O(1)',
    dataStructure: 'ARRAY_1D',
    code: {
      javascript: EXAMPLES.javascript.code,
      python: EXAMPLES.python.code,
      typescript: EXAMPLES.typescript.code,
      java: EXAMPLES.java.code,
      cpp: EXAMPLES.cpp.code,
      go: EXAMPLES.go.code,
      rust: EXAMPLES.rust.code,
      csharp: EXAMPLES.csharp.code,
      ruby: EXAMPLES.ruby.code,
      sql: EXAMPLES.sql.code
    }
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    category: 'Searching',
    difficulty: 'Easy',
    description: 'Finds the position of a target value within a sorted array by repeatedly halving the search interval.',
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    dataStructure: 'ARRAY_1D',
    code: {
      javascript: `// Binary Search Visualization
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    let midValue = arr[mid];
    
    if (midValue === target) {
      return mid; // Target found!
    } else if (midValue < target) {
      left = mid + 1; // Search right half
    } else {
      right = mid - 1; // Search left half
    }
  }
  return -1; // Not found
}

let sortedNums = [4, 9, 15, 23, 38, 45, 56, 72, 89, 94];
let target = 45;
let foundIndex = binarySearch(sortedNums, target);
`,
      python: `# Binary Search in Python
def binary_search(arr, target):
    left = 0
    right = len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        mid_val = arr[mid]
        if mid_val == target:
            return mid
        elif mid_val < target:
            left = mid + 1
        else:
            right = mid - 1
            
    return -1

sorted_nums = [4, 9, 15, 23, 38, 45, 56, 72, 89, 94]
target = 45
found_index = binary_search(sorted_nums, target)
`,
      cpp: `// Binary Search in C++
#include <iostream>
#include <vector>

int binarySearch(const std::vector<int>& arr, int target) {
    int left = 0;
    int right = arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    std::vector<int> sortedNums = {4, 9, 15, 23, 38, 45, 56, 72, 89, 94};
    int target = 45;
    int foundIndex = binarySearch(sortedNums, target);
    return 0;
}
`,
      java: `// Binary Search in Java
public class Main {
    public static int binarySearch(int[] arr, int target) {
        int left = 0;
        int right = arr.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] sortedNums = {4, 9, 15, 23, 38, 45, 56, 72, 89, 94};
        int target = 45;
        int foundIndex = binarySearch(sortedNums, target);
    }
}
`
    }
  },
  {
    id: 'two-sum-pointers',
    title: 'Two Sum (Sorted Two Pointers)',
    category: 'Two Pointers',
    difficulty: 'Easy',
    description: 'Finds two numbers in a sorted array that add up to a target sum using left and right converging pointers.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    dataStructure: 'ARRAY_1D',
    code: {
      javascript: `// Two Sum with Two Pointers
function twoSumSorted(arr, targetSum) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left < right) {
    let currentSum = arr[left] + arr[right];
    if (currentSum === targetSum) {
      return [left, right]; // Found pair!
    } else if (currentSum < targetSum) {
      left++; // Need larger sum
    } else {
      right--; // Need smaller sum
    }
  }
  return null;
}

let numbers = [2, 5, 8, 11, 14, 19, 23, 27];
let targetSum = 22; // 8 + 14 = 22 (indices 2 and 4)
let resultPair = twoSumSorted(numbers, targetSum);
`,
      python: `# Two Sum with Two Pointers in Python
def two_sum_sorted(arr, target_sum):
    left = 0
    right = len(arr) - 1
    while left < right:
        curr = arr[left] + arr[right]
        if curr == target_sum:
            return (left, right)
        elif curr < target_sum:
            left += 1
        else:
            right -= 1
    return None

numbers = [2, 5, 8, 11, 14, 19, 23, 27]
target_sum = 22
result_pair = two_sum_sorted(numbers, target_sum)
`,
      cpp: `// Two Sum Sorted in C++
#include <iostream>
#include <vector>

std::pair<int, int> twoSumSorted(const std::vector<int>& arr, int targetSum) {
    int left = 0, right = arr.size() - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == targetSum) return {left, right};
        if (sum < targetSum) left++;
        else right--;
    }
    return {-1, -1};
}

int main() {
    std::vector<int> numbers = {2, 5, 8, 11, 14, 19, 23, 27};
    auto res = twoSumSorted(numbers, 22);
    return 0;
}
`,
      java: `// Two Sum Sorted in Java
public class Main {
    public static int[] twoSumSorted(int[] arr, int targetSum) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int sum = arr[left] + arr[right];
            if (sum == targetSum) return new int[]{left, right};
            if (sum < targetSum) left++;
            else right--;
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        int[] numbers = {2, 5, 8, 11, 14, 19, 23, 27};
        int[] res = twoSumSorted(numbers, 22);
    }
}
`
    }
  },
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    category: 'Linked List',
    difficulty: 'Medium',
    description: 'Iteratively reverses a singly linked list in-place using prev, curr, and next pointers.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    dataStructure: 'LINKED_LIST',
    code: {
      javascript: `// Reverse Linked List
function ListNode(val, next = null) {
  return { val, next };
}

function reverseList(head) {
  let prev = null;
  let curr = head;
  
  while (curr !== null) {
    let nextTemp = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nextTemp;
  }
  
  return prev;
}

// Build list: 10 -> 20 -> 30 -> 40 -> 50 -> null
let head = ListNode(10, ListNode(20, ListNode(30, ListNode(40, ListNode(50)))));
let reversedHead = reverseList(head);
`,
      python: `# Reverse Linked List in Python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    prev = None
    curr = head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev

head = ListNode(10, ListNode(20, ListNode(30, ListNode(40, ListNode(50)))))
reversed_head = reverse_list(head)
`,
      cpp: `// Reverse Linked List in C++
#include <iostream>

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int x, ListNode *n = nullptr) : val(x), next(n) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* nextTemp = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}

int main() {
    ListNode* head = new ListNode(10, new ListNode(20, new ListNode(30, new ListNode(40, new ListNode(50)))));
    ListNode* res = reverseList(head);
    return 0;
}
`,
      java: `// Reverse Linked List in Java
class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

public class Main {
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null;
        ListNode curr = head;
        while (curr != null) {
            ListNode nextTemp = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nextTemp;
        }
        return prev;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(10, new ListNode(20, new ListNode(30, new ListNode(40, new ListNode(50)))));
        ListNode res = reverseList(head);
    }
}
`
    }
  },
  {
    id: 'tree-traversal',
    title: 'Binary Tree Inorder Traversal',
    category: 'Trees & Recursion',
    difficulty: 'Medium',
    description: 'Traverses a binary tree recursively in Left-Root-Right order, inspecting each subtree state.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(H)',
    dataStructure: 'BINARY_TREE',
    code: {
      javascript: `// Binary Tree Inorder Traversal
function TreeNode(val, left = null, right = null) {
  return { val, left, right };
}

function inorderTraversal(root, result = []) {
  if (root === null) {
    return result;
  }
  
  // Traverse Left Subtree
  inorderTraversal(root.left, result);
  
  // Visit Root Node
  result.push(root.val);
  
  // Traverse Right Subtree
  inorderTraversal(root.right, result);
  
  return result;
}

// Construct Tree:
//        40
//       /  \\
//      20   60
//     /  \\    \\
//    10  30   70
let root = TreeNode(40,
  TreeNode(20, TreeNode(10), TreeNode(30)),
  TreeNode(60, null, TreeNode(70))
);

let visitedOrder = inorderTraversal(root);
`,
      python: `# Binary Tree Inorder Traversal in Python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def inorder_traversal(root, result=None):
    if result is None:
        result = []
    if not root:
        return result
    inorder_traversal(root.left, result)
    result.append(root.val)
    inorder_traversal(root.right, result)
    return result

root = TreeNode(40,
    TreeNode(20, TreeNode(10), TreeNode(30)),
    TreeNode(60, None, TreeNode(70))
)
visited = inorder_traversal(root)
`,
      cpp: `// Binary Tree Inorder in C++
#include <iostream>
#include <vector>

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x, TreeNode *l = nullptr, TreeNode *r = nullptr) : val(x), left(l), right(r) {}
};

void inorder(TreeNode* root, std::vector<int>& res) {
    if (!root) return;
    inorder(root->left, res);
    res.push_back(root->val);
    inorder(root->right, res);
}

int main() {
    TreeNode* root = new TreeNode(40,
        new TreeNode(20, new TreeNode(10), new TreeNode(30)),
        new TreeNode(60, nullptr, new TreeNode(70))
    );
    std::vector<int> res;
    inorder(root, res);
    return 0;
}
`,
      java: `// Binary Tree Inorder in Java
import java.util.*;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val; this.left = left; this.right = right;
    }
}

public class Main {
    public static void inorder(TreeNode root, List<Integer> res) {
        if (root == null) return;
        inorder(root.left, res);
        res.add(root.val);
        inorder(root.right, res);
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(40,
            new TreeNode(20, new TreeNode(10), new TreeNode(30)),
            new TreeNode(60, null, new TreeNode(70))
        );
        List<Integer> res = new ArrayList<>();
        inorder(root, res);
    }
}
`
    }
  },
  {
    id: 'fibonacci-recursion',
    title: 'Fibonacci (Recursion & Call Stack)',
    category: 'Recursion',
    difficulty: 'Medium',
    description: 'Computes Fibonacci numbers via recursive tree calls, showcasing stack frame push/pop transitions.',
    timeComplexity: 'O(2ⁿ)',
    spaceComplexity: 'O(N)',
    dataStructure: 'CALL_STACK',
    code: {
      javascript: `// Recursive Fibonacci with Call Stack
function fib(n) {
  if (n <= 1) {
    return n;
  }
  
  let left = fib(n - 1);
  let right = fib(n - 2);
  let result = left + right;
  return result;
}

let n = 5;
let fibResult = fib(n);
`,
      python: `# Fibonacci with Memoization in Python
def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

n = 6
fib_result = fib(n)
print(f"Fib({n}) = {fib_result}")
`,
      cpp: `// Fibonacci in C++
#include <iostream>

int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    int n = 5;
    int res = fib(n);
    return 0;
}
`,
      java: `// Fibonacci in Java
public class Main {
    public static int fib(int n) {
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        int res = fib(5);
    }
}
`
    }
  },
  {
    id: 'dp-grid-paths',
    title: 'Unique Paths (2D DP Matrix)',
    category: 'Dynamic Programming',
    difficulty: 'Medium',
    description: 'Fills a 2D dynamic programming grid where each cell (r, c) equals paths from top + paths from left.',
    timeComplexity: 'O(M × N)',
    spaceComplexity: 'O(M × N)',
    dataStructure: 'MATRIX_2D',
    code: {
      javascript: `// 2D Dynamic Programming Grid: Unique Paths
function uniquePaths(m, n) {
  // Initialize m x n grid filled with 1s
  let dp = Array.from({ length: m }, () => Array(n).fill(1));
  
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      let fromTop = dp[r - 1][c];
      let fromLeft = dp[r][c - 1];
      dp[r][c] = fromTop + fromLeft;
    }
  }
  
  return dp[m - 1][n - 1];
}

let rows = 4;
let cols = 5;
let totalPaths = uniquePaths(rows, cols);
`,
      python: `# Unique Paths in Python
def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]

rows, cols = 4, 5
total_paths = unique_paths(rows, cols)
`,
      cpp: `// Unique Paths in C++
#include <iostream>
#include <vector>

int uniquePaths(int m, int n) {
    std::vector<std::vector<int>> dp(m, std::vector<int>(n, 1));
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }
    return dp[m - 1][n - 1];
}

int main() {
    int paths = uniquePaths(4, 5);
    return 0;
}
`,
      java: `// Unique Paths in Java
public class Main {
    public static int uniquePaths(int m, int n) {
        int[][] dp = new int[m][n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 || c == 0) dp[r][c] = 1;
                else dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
            }
        }
        return dp[m - 1][n - 1];
    }

    public static void main(String[] args) {
        int paths = uniquePaths(4, 5);
    }
}
`
    }
  }
];

export const DEFAULT_EXAMPLE = ALGORITHM_EXAMPLES[0];
