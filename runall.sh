#!/bin/bash

# Usage: ./runall.sh <directory> [--limit <number>] [--engine <js|c>] [--output <file>]
# Example: ./runall.sh ./tests/uf20.91 --limit 50 --engine c --output c_results.txt

DIR=$(dirname "$0")
cd "$DIR" || exit 1

# Defaults
TARGET_DIR=""
LIMIT=100
ENGINE="js"
OUTPUT_FILE=""

# Parse arguments
while [[ "$#" -gt 0 ]]; do
    case $1 in
        --limit)
            LIMIT="$2"
            shift 2
            ;;
        --engine)
            ENGINE="$2"
            shift 2
            ;;
        --output)
            OUTPUT_FILE="$2"
            shift 2
            ;;
        *)
            if [[ -z "$TARGET_DIR" ]]; then
                TARGET_DIR="$1"
            fi
            shift
            ;;
    esac
done

# Validate directory
if [[ -z "$TARGET_DIR" ]]; then
    echo "Error: No directory provided."
    echo "Usage: $0 <directory> [--limit <number>] [--engine <js|c>] [--output <file>]"
    exit 1
fi

# Validate engine
if [[ "$ENGINE" != "js" && "$ENGINE" != "c" ]]; then
    echo "Error: Invalid engine '$ENGINE'. Must be 'js' or 'c'."
    exit 1
fi

# Determine the command to run
if [[ "$ENGINE" == "js" ]]; then
    CMD="node src/main.js --full"
    ENGINE_NAME="JavaScript (Node.js)"
else
    CMD="./c-engine/sat-solver --full"
    ENGINE_NAME="C (GCC -O3)"
fi

num=0
files=$(find "$TARGET_DIR" -maxdepth 1 -name "*.cnf" -type f)

# If --output is provided, redirect all output to the file
if [[ -n "$OUTPUT_FILE" ]]; then
    {
        echo "Running tests using: $ENGINE_NAME"
        for file in $files; do
            if [[ $num -ge $LIMIT ]]; then
                break
            fi
            echo "Running test $num: $file"
            $CMD "$file"
            ((num++))
        done
        echo "Completed $num tests."
    } > "$OUTPUT_FILE"

    # Strip ANSI color codes from the output file
    sed -i 's/\x1b\[[0-9;]*m//g' "$OUTPUT_FILE"
    echo "Output saved to $OUTPUT_FILE (ANSI codes stripped)."
else
    # Run without output redirection (colored terminal output)
    echo "Running tests using: $ENGINE_NAME"
    for file in $files; do
        if [[ $num -ge $LIMIT ]]; then
            break
        fi
        echo "Running test $num: $file"
        $CMD "$file"
        ((num++))
    done
    echo "Completed $num tests."
fi