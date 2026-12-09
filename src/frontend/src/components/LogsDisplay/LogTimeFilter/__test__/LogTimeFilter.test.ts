import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import dayjs from 'dayjs';
import LogTimeFilter from '@/components/LogsDisplay/LogTimeFilter/LogTimeFilter.vue';

interface LogTimeFilterInterface {
  handleChange: (value: [string, string] | null | undefined) => void;
}

describe('LogTimeFilter', () => {
  it('emits start and end dates when a date range is selected', () => {
    const wrapper = mount(LogTimeFilter);
    const vm = wrapper.vm as unknown as LogTimeFilterInterface;

    vm.handleChange(['2025-01-10', '2025-01-11']);

    expect(wrapper.emitted('change')?.[0]).toStrictEqual([
      dayjs('2025-01-10').startOf('day').toDate(),
      dayjs('2025-01-11').endOf('day').toDate(),
    ]);
  });

  it('emits undefined bounds when the date range is cleared', () => {
    const wrapper = mount(LogTimeFilter, {
      props: {
        startDate: new Date('2025-01-10'),
        endDate: new Date('2025-01-11'),
      },
    });
    const vm = wrapper.vm as unknown as LogTimeFilterInterface;

    vm.handleChange(undefined);

    expect(wrapper.emitted('change')?.[0]).toStrictEqual([
      undefined,
      undefined,
    ]);
  });
});
