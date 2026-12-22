type CleanupAction = () => Promise<void>;

// Collects cleanup actions and runs them once, newest first.
export class CleanupRegistry {
  private readonly actions: { name: string; action: CleanupAction }[] = [];
  private started = false;

  register(name: string, action: CleanupAction): void {
    if (this.started) {
      throw new Error(`Cleanup has already run; cannot register "${name}"`);
    }
    this.actions.push({ name, action });
  }

  // Runs every action even after failures, then reports all of them together.
  async run(): Promise<void> {
    this.started = true;
    const failures: Error[] = [];

    for (const { name, action } of this.actions.splice(0).reverse()) {
      try {
        await action();
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        failures.push(new Error(`${name}: ${reason}`, { cause: error }));
      }
    }

    if (failures.length > 0) {
      const list = failures.map((failure) => `- ${failure.message}`);
      throw new AggregateError(
        failures,
        [`${failures.length} cleanup action(s) failed:`, ...list].join('\n'),
      );
    }
  }
}
