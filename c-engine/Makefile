CC = gcc
CFLAGS = -Wall -Wextra -O3 -std=gnu11
TARGET = sat-solver
SRC = main.c parser.c structures.c brute.c dpll.c util.c

all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC) -lm

clean:
	rm -f $(TARGET)