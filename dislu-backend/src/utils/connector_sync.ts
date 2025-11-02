class Connector {
  self_triggered: boolean;

  constructor(self_triggered: boolean) {
    this.self_triggered = self_triggered;
  }

  public async sync(
    entity: string,
    entity_id: string,
    method: string
  ): Promise<void> {
    // if self_triggered: do nothing
    return new Promise<void>((resolve, reject) => {
      // TODO: implement this function
      resolve();
    });
  }
}

export default Connector;
