#!/usr/bin/env python3
import os
import sys
import subprocess
import json


def clear_screen():
    print("[2J[H", end="", flush=True)  # ANSI clear screen; no shell needed


def print_header():
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║             REFLECTIVE JOURNAL - MONOREPO                    ║")
    print("╚══════════════════════════════════════════════════════════════╝")


def run_make():
    print("\n[EXEC] Running make...")
    subprocess.run(["make"], check=False)
    input("\n[PRESS ENTER TO CONTINUE]")


def show_scripts():
    if os.path.exists("package.json"):
        try:
            with open("package.json", "r") as f:
                data = json.load(f)
                scripts = data.get("scripts", {})
                print("\n--- Available Scripts ---")
                for k, v in scripts.items():
                    print(f"{k}: {v}")
        except Exception as e:
            print(f"Error reading package.json: {e}")
    else:
        print("\n[WARN] package.json not found.")
    input("\n[PRESS ENTER TO CONTINUE]")


def menu():
    while True:
        clear_screen()
        print_header()
        print("\n1. Run Makefile")
        print("2. Show NPM Scripts")
        print("3. View Deployment Guide")
        print("0. Back to Main Menu")

        choice = input("\nEnter choice: ")

        if choice == "1":
            run_make()
        elif choice == "2":
            show_scripts()
        elif choice == "3":
            if os.path.exists("DEPLOYMENT_GUIDE.md"):
                with open("DEPLOYMENT_GUIDE.md", "r") as f:
                    print(f.read())
            input("\n[PRESS ENTER TO CONTINUE]")
        elif choice == "0":
            sys.exit(0)


if __name__ == "__main__":
    menu()
