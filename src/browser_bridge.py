"""Optional launcher for the two offline pages. No local server is needed."""
import argparse
from pathlib import Path
import webbrowser


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lab", action="store_true", help="Open the performance viewer")
    parser.add_argument("--print-url", action="store_true", help="Show the file URI without opening it")
    args = parser.parse_args()
    name = "Performance.html" if args.lab else "Plastic Patrol.html"
    page = Path(__file__).resolve().parents[1] / "outputs" / name
    if not page.is_file():
        parser.error(f"Missing {page}")
    if args.print_url:
        print(page.as_uri())
    elif not webbrowser.open(page.as_uri(), new=2):
        parser.error(f"Could not start the default browser. Open {page} directly.")


if __name__ == "__main__":
    main()
