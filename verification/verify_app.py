import time
from playwright.sync_api import sync_playwright

def verify_app():
    print("Starting verification...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        try:
            # 1. Load the page
            print("Navigating to http://localhost:3000...")
            page.goto("http://localhost:3000")
            page.wait_for_load_state("networkidle")

            # Take screenshot of initial load
            page.screenshot(path="verification/step1_initial_load.png")
            print("Initial page loaded. Screenshot saved to verification/step1_initial_load.png")

            # 2. Check for Onboarding - Step 1: Pick a Ghost Name
            print("Checking for Onboarding (Step 1)...")
            try:
                # Look for "Pick a Ghost Name" or input field
                page.wait_for_selector("text=Pick a Ghost Name", timeout=5000)
                print("Onboarding Step 1 found.")

                # Enter username
                print("Entering username...")
                page.fill("input[placeholder='e.g. ShadowHunter']", "TestUser_Verify")

                # Click Continue
                print("Clicking Continue...")
                page.click("button:has-text('Continue')")

            except Exception as e:
                print(f"Onboarding Step 1 not found or failed: {e}")
                # If we are already logged in from a previous session (localStorage), we might skip this.
                # But since we use a new context, localStorage should be empty unless persisted elsewhere?
                # Actually, browser.new_context() starts fresh.

            # 3. Check for Onboarding - Step 2: Select Server
            print("Checking for Onboarding (Step 2)...")
            try:
                page.wait_for_selector("text=Select Server", timeout=5000)
                print("Onboarding Step 2 found.")

                # Take screenshot
                page.screenshot(path="verification/step2_select_server.png")

                # Select a city (e.g., Mumbai)
                print("Selecting city 'Mumbai'...")
                # The cities are buttons. Let's find one with text "Mumbai"
                page.click("button:has-text('Mumbai')")

                # Click Enter Room
                print("Clicking Enter Room...")
                page.click("button:has-text('Enter Room')")

            except Exception as e:
                print(f"Onboarding Step 2 not found or failed: {e}")

            # 4. Verify Main Feed
            print("Waiting for Main Feed...")
            try:
                # Wait for "tellme" header or "Sector silent..." (empty state)
                # The header has "tellme" in h1
                page.wait_for_selector("text=tellme", timeout=10000)
                print("Main Feed detected!")

                page.screenshot(path="verification/step3_main_feed.png")
                print("Main feed screenshot saved to verification/step3_main_feed.png")

            except Exception as e:
                print(f"Main Feed not found: {e}")
                page.screenshot(path="verification/error_main_feed_timeout.png")
                raise e

        except Exception as e:
            print(f"Verification failed: {e}")
            page.screenshot(path="verification/failure.png")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_app()
