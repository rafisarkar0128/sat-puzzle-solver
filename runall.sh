#!/bin/bash

DIR=$(dirname "$0")

cd "$DIR" || exit 1

num=0

# This script runs all the tests in the provided directory and its subdirectories.
files=$(find . -name "*.cnf" -type f)
for file in $files; do
    if [[ $num == 100 ]]; then
        break;
    fi
    echo "Running test $num: $file"
    node src/main.js --full "$file"
    ((num++))
done
