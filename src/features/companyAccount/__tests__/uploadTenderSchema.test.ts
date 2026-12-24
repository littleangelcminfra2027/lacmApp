import { EMPTY_TENDER, uploadTenderSchema } from '../schemas/uploadTenderSchema';

const valid = {
  ...EMPTY_TENDER,
  title: 'Civil works, 80 MW solar block',
  projectId: 'pr-1',
  valueCrore: '1,450.5',
  lastDate: '2026-12-30',
};

describe('uploadTenderSchema', () => {
  it('reads the value in crore', () => {
    expect(uploadTenderSchema.parse(valid).valueCrore).toBe(1450.5);
  });

  it('rejects a value that is not a positive number', () => {
    const result = uploadTenderSchema.safeParse({ ...valid, valueCrore: 'forty' });
    expect(result.error?.issues[0]?.message).toBe('uploadTender.errors.value');
  });

  it('needs a title and a project', () => {
    const result = uploadTenderSchema.safeParse({ ...valid, title: '', projectId: '' });
    expect(result.error?.issues.map(issue => issue.message)).toEqual([
      'uploadTender.errors.title',
      'uploadTender.errors.project',
    ]);
  });
});
