/**
 * Supported Languages and Configuration for Judge0 CE & Monaco Editor
 * 60+ Judge0 Languages classified into Tiers:
 * - Tier 1: Python (Full step tracing via sys.settrace)
 * - Tier 2: JavaScript, TypeScript (In-browser execution engine)
 * - Tier 3: Remote Judge0 compilation & execution (C++, Java, Rust, Go, etc.)
 */

export const LANGUAGES = [
  // ─── TIER 1: Python (Full Step-by-Step Tracing) ───────────────────────────
  {
    id: 71,
    key: 'python',
    name: 'Python (3.8.1)',
    monaco: 'python',
    monacoLang: 'python',
    emoji: '🐍',
    icon: '🐍',
    tier: 1,
    judge0Id: 71,
    extension: '.py',
    boilerplate: `# Python Algorithm Visualization
def binary_search(arr, target):
    left = 0
    right = len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
            
    return -1

nums = [10, 23, 35, 42, 59, 68, 77, 85, 99]
target = 59
result = binary_search(nums, target)
print(f"Target found at index: {result}")
`
  },

  // ─── TIER 2: In-Browser JavaScript & TypeScript ──────────────────────────
  {
    id: 63,
    key: 'javascript',
    name: 'JavaScript (Node.js 12.14.0)',
    monaco: 'javascript',
    monacoLang: 'javascript',
    emoji: '🟨',
    icon: '⚡',
    tier: 2,
    judge0Id: 63,
    extension: '.js',
    boilerplate: `// JavaScript Algorithm Visualization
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
bubbleSort(numbers);
`
  },
  {
    id: 94,
    key: 'typescript',
    name: 'TypeScript (3.7.4)',
    monaco: 'typescript',
    monacoLang: 'typescript',
    emoji: '🟦',
    icon: '🟦',
    tier: 2,
    judge0Id: 94,
    extension: '.ts',
    boilerplate: `// TypeScript Algorithm Visualization
function quickSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  return [...quickSort(left), ...middle, ...quickSort(right)];
}

const data: number[] = [38, 27, 43, 3, 9, 82, 10];
const sorted = quickSort(data);
console.log(sorted);
`
  },

  // ─── TIER 3: Compiled & Interpreted Judge0 Languages ──────────────────────
  {
    id: 54,
    key: 'cpp',
    name: 'C++ (GCC 9.2.0)',
    monaco: 'cpp',
    monacoLang: 'cpp',
    emoji: '⚙️',
    icon: '⚙️',
    tier: 3,
    judge0Id: 54,
    extension: '.cpp',
    boilerplate: `// C++ Algorithm Visualization
#include <iostream>
#include <vector>

void selectionSort(std::vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        int min_idx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[min_idx]) {
                min_idx = j;
            }
        }
        std::swap(arr[i], arr[min_idx]);
    }
}

int main() {
    std::vector<int> numbers = {29, 10, 14, 37, 13};
    selectionSort(numbers);
    for (int x : numbers) std::cout << x << " ";
    std::cout << "\\n";
    return 0;
}
`
  },
  {
    id: 53,
    key: 'cpp-clang',
    name: 'C++ (Clang 7.0.1)',
    monaco: 'cpp',
    monacoLang: 'cpp',
    emoji: '⚙️',
    icon: '⚙️',
    tier: 3,
    judge0Id: 53,
    extension: '.cpp'
  },
  {
    id: 52,
    key: 'cpp-gcc8',
    name: 'C++ (GCC 8.3.0)',
    monaco: 'cpp',
    monacoLang: 'cpp',
    emoji: '⚙️',
    icon: '⚙️',
    tier: 3,
    judge0Id: 52,
    extension: '.cpp'
  },
  {
    id: 50,
    key: 'c',
    name: 'C (GCC 9.2.0)',
    monaco: 'c',
    monacoLang: 'c',
    emoji: '🔵',
    icon: '🔵',
    tier: 3,
    judge0Id: 50,
    extension: '.c',
    boilerplate: `#include <stdio.h>

int main() {
    int arr[] = {64, 25, 12, 22, 11};
    int n = 5;
    printf("Array size: %d\\n", n);
    return 0;
}
`
  },
  {
    id: 49,
    key: 'c-clang',
    name: 'C (Clang 7.0.1)',
    monaco: 'c',
    monacoLang: 'c',
    emoji: '🔵',
    icon: '🔵',
    tier: 3,
    judge0Id: 49,
    extension: '.c'
  },
  {
    id: 48,
    key: 'c-gcc8',
    name: 'C (GCC 8.3.0)',
    monaco: 'c',
    monacoLang: 'c',
    emoji: '🔵',
    icon: '🔵',
    tier: 3,
    judge0Id: 48,
    extension: '.c'
  },
  {
    id: 62,
    key: 'java',
    name: 'Java (OpenJDK 13.0.1)',
    monaco: 'java',
    monacoLang: 'java',
    emoji: '☕',
    icon: '☕',
    tier: 3,
    judge0Id: 62,
    extension: '.java',
    boilerplate: `public class Main {
    public static void insertionSort(int[] arr) {
        int n = arr.length;
        for (int i = 1; i < n; ++i) {
            int key = arr[i];
            int j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j = j - 1;
            }
            arr[j + 1] = key;
        }
    }

    public static void main(String[] args) {
        int[] arr = {12, 11, 13, 5, 6};
        insertionSort(arr);
        for (int x : arr) System.out.print(x + " ");
        System.out.println();
    }
}
`
  },
  {
    id: 91,
    key: 'java-openjdk8',
    name: 'Java (OpenJDK 8)',
    monaco: 'java',
    monacoLang: 'java',
    emoji: '☕',
    icon: '☕',
    tier: 3,
    judge0Id: 91,
    extension: '.java'
  },
  {
    id: 60,
    key: 'go',
    name: 'Go (1.13.5)',
    monaco: 'go',
    monacoLang: 'go',
    emoji: '🐹',
    icon: '🐹',
    tier: 3,
    judge0Id: 60,
    extension: '.go',
    boilerplate: `package main

import "fmt"

func main() {
    numbers := []int{5, 2, 6, 3, 1, 4}
    fmt.Println("Initial array:", numbers)
}
`
  },
  {
    id: 73,
    key: 'rust',
    name: 'Rust (1.40.0)',
    monaco: 'rust',
    monacoLang: 'rust',
    emoji: '🦀',
    icon: '🦀',
    tier: 3,
    judge0Id: 73,
    extension: '.rs',
    boilerplate: `fn main() {
    let mut vec = vec![4, 2, 7, 1, 9];
    vec.sort();
    println!("Sorted vector: {:?}", vec);
}
`
  },
  {
    id: 72,
    key: 'ruby',
    name: 'Ruby (2.7.0)',
    monaco: 'ruby',
    monacoLang: 'ruby',
    emoji: '💎',
    icon: '💎',
    tier: 3,
    judge0Id: 72,
    extension: '.rb',
    boilerplate: `arr = [64, 34, 25, 12, 22, 11, 90]
puts "Sorted: #{arr.sort.inspect}"
`
  },
  {
    id: 68,
    key: 'php',
    name: 'PHP (7.4.1)',
    monaco: 'php',
    monacoLang: 'php',
    emoji: '🐘',
    icon: '🐘',
    tier: 3,
    judge0Id: 68,
    extension: '.php',
    boilerplate: `<?php
$arr = [5, 3, 8, 4, 2];
sort($arr);
print_r($arr);
`
  },
  {
    id: 83,
    key: 'csharp',
    name: 'C# (.NET Core SDK 3.1.406)',
    monaco: 'csharp',
    monacoLang: 'csharp',
    emoji: '🟣',
    icon: '🟣',
    tier: 3,
    judge0Id: 83,
    extension: '.cs',
    boilerplate: `using System;

public class Program {
    public static void Main() {
        int[] arr = { 4, 1, 8, 3 };
        Array.Sort(arr);
        Console.WriteLine(string.Join(", ", arr));
    }
}
`
  },
  {
    id: 51,
    key: 'csharp-mono',
    name: 'C# (Mono 6.6.0.161)',
    monaco: 'csharp',
    monacoLang: 'csharp',
    emoji: '🟣',
    icon: '🟣',
    tier: 3,
    judge0Id: 51,
    extension: '.cs'
  },
  {
    id: 81,
    key: 'kotlin',
    name: 'Kotlin (1.3.70)',
    monaco: 'kotlin',
    monacoLang: 'kotlin',
    emoji: '🎯',
    icon: '🎯',
    tier: 3,
    judge0Id: 81,
    extension: '.kt',
    boilerplate: `fun main() {
    val numbers = listOf(5, 2, 8, 1, 9)
    println("Sorted: \${numbers.sorted()}")
}
`
  },
  {
    id: 79,
    key: 'swift',
    name: 'Swift (5.2.3)',
    monaco: 'swift',
    monacoLang: 'swift',
    emoji: '🦅',
    icon: '🦅',
    tier: 3,
    judge0Id: 79,
    extension: '.swift',
    boilerplate: `let array = [4, 2, 7, 1, 3]
print("Sorted array: \\(array.sorted())")
`
  },
  {
    id: 82,
    key: 'sql',
    name: 'SQL (SQLite 3.27.2)',
    monaco: 'sql',
    monacoLang: 'sql',
    emoji: '🗄️',
    icon: '🗄️',
    tier: 3,
    judge0Id: 82,
    extension: '.sql',
    boilerplate: `CREATE TABLE items (id INTEGER PRIMARY KEY, value INTEGER);
INSERT INTO items (value) VALUES (10), (30), (20);
SELECT * FROM items ORDER BY value ASC;
`
  },
  {
    id: 98,
    key: 'r',
    name: 'R (3.6.1)',
    monaco: 'r',
    monacoLang: 'r',
    emoji: '📊',
    icon: '📊',
    tier: 3,
    judge0Id: 98,
    extension: '.r',
    boilerplate: `nums <- c(45, 12, 89, 34, 23)
print(sort(nums))
`
  },
  {
    id: 80,
    key: 'r-4',
    name: 'R (4.0.0)',
    monaco: 'r',
    monacoLang: 'r',
    emoji: '📊',
    icon: '📊',
    tier: 3,
    judge0Id: 80,
    extension: '.r'
  },
  {
    id: 61,
    key: 'haskell',
    name: 'Haskell (GHC 8.8.1)',
    monaco: 'haskell',
    monacoLang: 'haskell',
    emoji: 'λ',
    icon: 'λ',
    tier: 3,
    judge0Id: 61,
    extension: '.hs',
    boilerplate: `main :: IO ()
main = print [1, 2, 3, 4, 5]
`
  },
  {
    id: 69,
    key: 'prolog',
    name: 'Prolog (GNU Prolog 1.4.5)',
    monaco: 'prolog',
    monacoLang: 'prolog',
    emoji: '🦉',
    icon: '🦉',
    tier: 3,
    judge0Id: 69,
    extension: '.pro'
  },
  {
    id: 45,
    key: 'assembly',
    name: 'Assembly (NASM 2.14.02)',
    monaco: 'assembly',
    monacoLang: 'assembly',
    emoji: '🔧',
    icon: '🔧',
    tier: 3,
    judge0Id: 45,
    extension: '.asm'
  },
  {
    id: 56,
    key: 'd',
    name: 'D (DMD 2.089.1)',
    monaco: 'd',
    monacoLang: 'd',
    emoji: '🇩',
    icon: '🇩',
    tier: 3,
    judge0Id: 56,
    extension: '.d'
  },
  {
    id: 55,
    key: 'lisp',
    name: 'Common Lisp (SBCL 2.0.0)',
    monaco: 'clojure',
    monacoLang: 'clojure',
    emoji: '📜',
    icon: '📜',
    tier: 3,
    judge0Id: 55,
    extension: '.lisp'
  },
  {
    id: 57,
    key: 'elixir',
    name: 'Elixir (1.9.4)',
    monaco: 'elixir',
    monacoLang: 'elixir',
    emoji: '💧',
    icon: '💧',
    tier: 3,
    judge0Id: 57,
    extension: '.ex'
  },
  {
    id: 58,
    key: 'erlang',
    name: 'Erlang (OTP 22.2)',
    monaco: 'erlang',
    monacoLang: 'erlang',
    emoji: '🔴',
    icon: '🔴',
    tier: 3,
    judge0Id: 58,
    extension: '.erl'
  },
  {
    id: 59,
    key: 'fortran',
    name: 'Fortran (GFortran 9.2.0)',
    monaco: 'fortran',
    monacoLang: 'fortran',
    emoji: '🔢',
    icon: '🔢',
    tier: 3,
    judge0Id: 59,
    extension: '.f90'
  },
  {
    id: 65,
    key: 'groovy',
    name: 'Groovy (3.0.3)',
    monaco: 'groovy',
    monacoLang: 'groovy',
    emoji: '🍸',
    icon: '🍸',
    tier: 3,
    judge0Id: 65,
    extension: '.groovy'
  },
  {
    id: 67,
    key: 'pascal',
    name: 'Pascal (FPC 3.0.4)',
    monaco: 'pascal',
    monacoLang: 'pascal',
    emoji: '📐',
    icon: '📐',
    tier: 3,
    judge0Id: 67,
    extension: '.pas'
  },
  {
    id: 85,
    key: 'perl',
    name: 'Perl (5.28.1)',
    monaco: 'perl',
    monacoLang: 'perl',
    emoji: '🐪',
    icon: '🐪',
    tier: 3,
    judge0Id: 85,
    extension: '.pl'
  },
  {
    id: 86,
    key: 'clojure',
    name: 'Clojure (1.10.1)',
    monaco: 'clojure',
    monacoLang: 'clojure',
    emoji: '🍀',
    icon: '🍀',
    tier: 3,
    judge0Id: 86,
    extension: '.clj'
  },
  {
    id: 87,
    key: 'fsharp',
    name: 'F# (.NET Core SDK 3.1.202)',
    monaco: 'fsharp',
    monacoLang: 'fsharp',
    emoji: '⚡',
    icon: '⚡',
    tier: 3,
    judge0Id: 87,
    extension: '.fs'
  },
  {
    id: 66,
    key: 'ocaml',
    name: 'OCaml (4.09.0)',
    monaco: 'ocaml',
    monacoLang: 'ocaml',
    emoji: '🐫',
    icon: '🐫',
    tier: 3,
    judge0Id: 66,
    extension: '.ml'
  },
  {
    id: 78,
    key: 'objective-c',
    name: 'Objective-C (Clang 7.0.1)',
    monaco: 'objective-c',
    monacoLang: 'objective-c',
    emoji: '🍎',
    icon: '🍎',
    tier: 3,
    judge0Id: 78,
    extension: '.m'
  },
  {
    id: 84,
    key: 'vala',
    name: 'Vala (0.46.4)',
    monaco: 'vala',
    monacoLang: 'vala',
    emoji: '📦',
    icon: '📦',
    tier: 3,
    judge0Id: 84,
    extension: '.vala'
  },
  {
    id: 46,
    key: 'bash',
    name: 'Bash (5.0.0)',
    monaco: 'shell',
    monacoLang: 'shell',
    emoji: '🐚',
    icon: '🐚',
    tier: 3,
    judge0Id: 46,
    extension: '.sh'
  },
  {
    id: 47,
    key: 'basic',
    name: 'Basic (FBC 1.07.1)',
    monaco: 'vb',
    monacoLang: 'vb',
    emoji: '💾',
    icon: '💾',
    tier: 3,
    judge0Id: 47,
    extension: '.bas'
  },
  {
    id: 89,
    key: 'crystal',
    name: 'Crystal (0.32.1)',
    monaco: 'crystal',
    monacoLang: 'crystal',
    emoji: '🔮',
    icon: '🔮',
    tier: 3,
    judge0Id: 89,
    extension: '.cr'
  },
  {
    id: 92,
    key: 'dart',
    name: 'Dart (2.8.1)',
    monaco: 'dart',
    monacoLang: 'dart',
    emoji: '🎯',
    icon: '🎯',
    tier: 3,
    judge0Id: 92,
    extension: '.dart'
  },
  {
    id: 96,
    key: 'nim',
    name: 'Nim (1.0.4)',
    monaco: 'nim',
    monacoLang: 'nim',
    emoji: '👑',
    icon: '👑',
    tier: 3,
    judge0Id: 96,
    extension: '.nim'
  },
  {
    id: 108,
    key: 'vbnet',
    name: 'VB.NET (.NET Core SDK 3.1.406)',
    monaco: 'vb',
    monacoLang: 'vb',
    emoji: '🔷',
    icon: '🔷',
    tier: 3,
    judge0Id: 108,
    extension: '.vb'
  },
  {
    id: 110,
    key: 'cobol',
    name: 'COBOL (OpenCOBOL 1.1)',
    monaco: 'cobol',
    monacoLang: 'cobol',
    emoji: '💼',
    icon: '💼',
    tier: 3,
    judge0Id: 110,
    extension: '.cbl'
  },
  {
    id: 64,
    key: 'lua',
    name: 'Lua (5.3.5)',
    monaco: 'lua',
    monacoLang: 'lua',
    emoji: '🌙',
    icon: '🌙',
    tier: 3,
    judge0Id: 64,
    extension: '.lua'
  },
  {
    id: 74,
    key: 'scala',
    name: 'Scala (2.13.2)',
    monaco: 'scala',
    monacoLang: 'scala',
    emoji: '🌀',
    icon: '🌀',
    tier: 3,
    judge0Id: 74,
    extension: '.scala'
  },
  {
    id: 95,
    key: 'octave',
    name: 'Octave (GNU Octave 5.1.0)',
    monaco: 'matlab',
    monacoLang: 'matlab',
    emoji: '📈',
    icon: '📈',
    tier: 3,
    judge0Id: 95,
    extension: '.m'
  },
  {
    id: 70,
    key: 'python2',
    name: 'Python 2 (2.7.17)',
    monaco: 'python',
    monacoLang: 'python',
    emoji: '🐍',
    icon: '🐍',
    tier: 3,
    judge0Id: 70,
    extension: '.py'
  },
  {
    id: 97,
    key: 'smalltalk',
    name: 'Smalltalk (GNU Smalltalk 3.2.92)',
    monaco: 'smalltalk',
    monacoLang: 'smalltalk',
    emoji: '💬',
    icon: '💬',
    tier: 3,
    judge0Id: 97,
    extension: '.st'
  },
  {
    id: 99,
    key: 'zig',
    name: 'Zig (0.6.0)',
    monaco: 'zig',
    monacoLang: 'zig',
    emoji: '⚡',
    icon: '⚡',
    tier: 3,
    judge0Id: 99,
    extension: '.zig'
  },
  {
    id: 100,
    key: 'forth',
    name: 'Forth (Gforth 0.7.3)',
    monaco: 'forth',
    monacoLang: 'forth',
    emoji: '⏩',
    icon: '⏩',
    tier: 3,
    judge0Id: 100,
    extension: '.fth'
  },
  {
    id: 101,
    key: 'racket',
    name: 'Racket (7.5)',
    monaco: 'scheme',
    monacoLang: 'scheme',
    emoji: '🏸',
    icon: '🏸',
    tier: 3,
    judge0Id: 101,
    extension: '.rkt'
  },
  {
    id: 102,
    key: 'scheme',
    name: 'Scheme (Gauche 0.9.9)',
    monaco: 'scheme',
    monacoLang: 'scheme',
    emoji: '📜',
    icon: '📜',
    tier: 3,
    judge0Id: 102,
    extension: '.scm'
  },
  {
    id: 103,
    key: 'ada',
    name: 'Ada (GNAT 9.2.0)',
    monaco: 'ada',
    monacoLang: 'ada',
    emoji: '🛡️',
    icon: '🛡️',
    tier: 3,
    judge0Id: 103,
    extension: '.adb'
  },
  {
    id: 104,
    key: 'julia',
    name: 'Julia (1.4.0)',
    monaco: 'julia',
    monacoLang: 'julia',
    emoji: '🔴',
    icon: '🔴',
    tier: 3,
    judge0Id: 104,
    extension: '.jl'
  },
  {
    id: 105,
    key: 'tcl',
    name: 'Tcl (8.6.10)',
    monaco: 'tcl',
    monacoLang: 'tcl',
    emoji: '🪶',
    icon: '🪶',
    tier: 3,
    judge0Id: 105,
    extension: '.tcl'
  },
  {
    id: 106,
    key: 'coffeescript',
    name: 'CoffeeScript (2.5.1)',
    monaco: 'coffeescript',
    monacoLang: 'coffeescript',
    emoji: '☕',
    icon: '☕',
    tier: 3,
    judge0Id: 106,
    extension: '.coffee'
  },
  {
    id: 77,
    key: 'cobol-gnucobol',
    name: 'COBOL (GnuCOBOL 2.2)',
    monaco: 'cobol',
    monacoLang: 'cobol',
    emoji: '💼',
    icon: '💼',
    tier: 3,
    judge0Id: 77,
    extension: '.cbl'
  },
  {
    id: 76,
    key: 'cpp-gcc7',
    name: 'C++ (GCC 7.4.0)',
    monaco: 'cpp',
    monacoLang: 'cpp',
    emoji: '⚙️',
    icon: '⚙️',
    tier: 3,
    judge0Id: 76,
    extension: '.cpp'
  },
  {
    id: 75,
    key: 'c-gcc7',
    name: 'C (GCC 7.4.0)',
    monaco: 'c',
    monacoLang: 'c',
    emoji: '🔵',
    icon: '🔵',
    tier: 3,
    judge0Id: 75,
    extension: '.c'
  },
  {
    id: 90,
    key: 'java-openjdk7',
    name: 'Java (OpenJDK 7)',
    monaco: 'java',
    monacoLang: 'java',
    emoji: '☕',
    icon: '☕',
    tier: 3,
    judge0Id: 90,
    extension: '.java'
  },
  {
    id: 88,
    key: 'vbnet-mono',
    name: 'VB.NET (Mono 6.6.0.161)',
    monaco: 'vb',
    monacoLang: 'vb',
    emoji: '🔷',
    icon: '🔷',
    tier: 3,
    judge0Id: 88,
    extension: '.vb'
  },
  {
    id: 43,
    key: 'plaintext',
    name: 'Plain Text',
    monaco: 'plaintext',
    monacoLang: 'plaintext',
    emoji: '📄',
    icon: '📄',
    tier: 3,
    judge0Id: 43,
    extension: '.txt'
  }
];

/**
 * Deduplicated list of primary language options sorted tier-first, then alphabetically
 */
export const LANGUAGE_OPTIONS = (() => {
  const seen = new Set();
  const options = [];

  for (const lang of LANGUAGES) {
    // Deduplicate by base language name (e.g., C++ (GCC 9.2.0) -> C++)
    const baseName = lang.name.split(' (')[0].trim();
    if (!seen.has(baseName)) {
      seen.add(baseName);
      options.push(lang);
    }
  }

  return options.sort((a, b) => {
    if (a.tier !== b.tier) {
      return a.tier - b.tier;
    }
    return a.name.localeCompare(b.name);
  });
})();

/**
 * Helper function to find a language definition by ID, key, monaco mode, or name
 */
export function byKey(key) {
  if (key === undefined || key === null) {
    return LANGUAGES[0];
  }

  if (typeof key === 'number') {
    return LANGUAGES.find((l) => l.id === key) || LANGUAGES[0];
  }

  const str = String(key).toLowerCase().trim();
  const parsedNum = parseInt(str, 10);
  if (!isNaN(parsedNum) && String(parsedNum) === str) {
    const byId = LANGUAGES.find((l) => l.id === parsedNum);
    if (byId) return byId;
  }

  return (
    LANGUAGES.find(
      (l) =>
        (l.key && l.key.toLowerCase() === str) ||
        (l.monaco && l.monaco.toLowerCase() === str) ||
        (l.name && l.name.toLowerCase() === str) ||
        (l.name && l.name.toLowerCase().startsWith(str)) ||
        (l.key && str.includes(l.key.toLowerCase()))
    ) || LANGUAGES[0]
  );
}

// Backwards compatibility aliases
export const SUPPORTED_LANGUAGES = LANGUAGE_OPTIONS;
export const DEFAULT_LANGUAGE = byKey('javascript');

