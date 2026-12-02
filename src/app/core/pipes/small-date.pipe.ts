import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'smallDate',
  standalone: true,
})
export class SmallDatePipe implements PipeTransform {
  private readonly meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  transform(value: string | null | undefined): string {
    if (!value) return '';

    // Extrae año, mes, día, hora y minutos directamente del texto
    // para evitar que la zona horaria del navegador altere la hora.
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
    if (!match) return value;

    const [, year, month, day, hour, minute] = match;
    const mes = this.meses[Number(month) - 1];
    const hora = Number(hour);
    const periodo = hora >= 12 ? 'pm' : 'am';
    const hora12 = hora % 12 === 0 ? 12 : hora % 12;

    return `${day} ${mes} ${year}, ${hora12}:${minute} ${periodo}`;
  }
}
