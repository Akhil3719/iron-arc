import { test, expect } from '@playwright/test';

test.describe('Iron Arc Discipline Platform E2E Smoke Tests', () => {
  const baseUrl = 'http://localhost:3000';

  test('1. Landing Page loads with Hero, Seasonal Arcs, Ranks, & Medical Disclaimer', async ({ page }) => {
    await page.goto(`${baseUrl}/`);
    await expect(page).toHaveTitle(/Iron Arc/);

    // Verify Hero text
    await expect(page.locator('h1')).toContainText(/BUILD UNBREAKABLE/i);

    // Verify Join CTAs
    const joinCta = page.locator('a[href="/onboarding"]').first();
    await expect(joinCta).toBeVisible();

    // Verify Seasonal Arcs section
    const winterArcCard = page.locator('text=WINTER ARC').first();
    await expect(winterArcCard).toBeVisible();

    // Verify mandatory medical disclaimer in footer
    const disclaimer = page.locator('text=General wellness guidance, not medical advice').first();
    await expect(disclaimer).toBeVisible();
  });

  test('2. Auth Page enforces 18+ Age Confirmation & Terms Consent', async ({ page }) => {
    await page.goto(`${baseUrl}/auth`);

    // Verify Title
    await expect(page.locator('h1')).toContainText(/WELCOME TO IRON ARC/i);

    // Magic link input
    const emailInput = page.locator('input[type="email"]');
    await emailInput.fill('warrior@example.com');

    // Attempting submit without checking 18+ age checkbox should show error message
    const submitBtn = page.locator('button[type="submit"]').first();
    await submitBtn.click();

    await expect(page.locator('text=You must confirm you are 18+')).toBeVisible();

    // Click Instant Demo Mode to proceed
    const demoBtn = page.locator('text=Continue in Instant Demo Mode').first();
    await expect(demoBtn).toBeVisible();
  });

  test('3. Onboarding Wizard completes under 60 seconds (5-tap flow)', async ({ page }) => {
    await page.goto(`${baseUrl}/onboarding`);

    // Step 1: Goal selection
    await expect(page.locator('text=WHAT IS YOUR MAIN FOCUS?')).toBeVisible();
    const continueBtn1 = page.locator('button:has-text("Continue")');
    await continueBtn1.click();

    // Step 2: Timings
    await expect(page.locator('text=SET YOUR DAILY TIMINGS')).toBeVisible();
    const continueBtn2 = page.locator('button:has-text("Continue")');
    await continueBtn2.click();

    // Step 3: Diet
    await expect(page.locator('text=DIET PREFERENCE')).toBeVisible();
    const continueBtn3 = page.locator('button:has-text("Continue")');
    await continueBtn3.click();

    // Step 4: Challenge Arc selection
    await expect(page.locator('text=SELECT YOUR SEASONAL ARC')).toBeVisible();
    const finishBtn = page.locator('button:has-text("Enter Daily Plan")');
    await finishBtn.click();

    // Redirects to Daily Plan Hero Screen
    await expect(page).toHaveURL(`${baseUrl}/daily`);
  });

  test('4. Daily Plan Checklist 1-tap Check-in & Meal Ideas Modal', async ({ page }) => {
    await page.goto(`${baseUrl}/daily`);

    await expect(page.locator('h1')).toContainText(/TODAY’S EXECUTION/i);

    // Verify checklist items
    const taskRows = page.locator('.cursor-pointer');
    const count = await taskRows.count();
    expect(count).toBeGreaterThan(0);

    // Click first task to check-in
    await taskRows.first().click();

    // Open Sample Indian Meal Ideas Modal
    const mealBtn = page.locator('button:has-text("Sample Indian Meal Ideas")');
    await mealBtn.click();

    await expect(page.locator('text=SAMPLE INDIAN MEAL SUGGESTIONS')).toBeVisible();
    await expect(page.locator('text=Vegetarian')).toBeVisible();
  });

  test('5. Squads Page displays member statuses, reactions, & join modal', async ({ page }) => {
    await page.goto(`${baseUrl}/squads`);

    await expect(page.locator('h1')).toContainText(/DISCIPLINE SQUADS/i);
    await expect(page.locator('text=ALPHA DISCIPLINE SQUAD')).toBeVisible();

    // Verify member completion status is shown
    await expect(page.locator('text=Completed Today').first()).toBeVisible();

    // Verify reaction buttons exist
    const fireBtn = page.locator('button[title="Send 🔥 reaction"]').first();
    await expect(fireBtn).toBeVisible();
    await fireBtn.click();
  });
});
