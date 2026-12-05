import { describe, it, expect } from 'vitest';
import { Deudor } from '../Deudor';

describe('Pruebas de la entidad Deudor', () => {
  
  it('debe calcular mora de 0 si el deudor no está vencido', () => {
    const fechaFutura = new Date();
    fechaFutura.setDate(fechaFutura.getDate() + 10);
    
    const deudor = new Deudor({
      saldoPendiente: 1000,
      fechaVencimiento: fechaFutura
    });

    expect(deudor.calcularMora()).toBe(0);
  });

  it('debe calcular la mora correctamente si el deudor está vencido', () => {
    const fechaPasada = new Date();
    fechaPasada.setDate(fechaPasada.getDate() - 10);

    const deudor = new Deudor({
      saldoPendiente: 1000,
      fechaVencimiento: fechaPasada
    });

    // 1000 * 0.02 = 20
    expect(deudor.calcularMora()).toBe(20);
  });
});