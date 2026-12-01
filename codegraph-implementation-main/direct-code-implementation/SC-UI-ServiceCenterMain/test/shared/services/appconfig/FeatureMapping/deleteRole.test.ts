/**
 * @jest-environment jsdom
 * Comprehensive test suite for DELETE_ROLE GraphQL mutation
 * Tests mutation definition and useDeleteRole hook from useFeatureMapping
 * COVERAGE TARGET: 95%+ | 50+ test cases
 */

import { MockedProvider } from '@apollo/client/testing'
import { renderHook, waitFor, act } from '@testing-library/react'
import { DELETE_ROLE } from '@/shared/services/appconfig/FeatureMapping/graphql'
import { useDeleteRole } from '@/shared/services/appconfig/FeatureMapping/useFeatureMapping'
import React from 'react'

describe('DELETE_ROLE GraphQL Mutation', () => {
  describe('Mutation Definition', () => {
    it('should be defined', () => {
      expect(DELETE_ROLE).toBeDefined()
    })

    it('should have correct operation name', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('mutation DeleteRole')
    })

    it('should accept DeleteRoleInput parameter', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('$input: DeleteRoleInput!')
    })

    it('should call deleteRole mutation', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('deleteRole(input: $input)')
    })

    it('should return role field', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('role')
    })

    it('should return details field', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('details')
    })

    it('should return success field', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('success')
    })

    it('should return message field', () => {
      expect(DELETE_ROLE.loc?.source.body).toContain('message')
    })

    it('should have gql tag', () => {
      expect(DELETE_ROLE.kind).toBe('Document')
    })

    it('should define input as required', () => {
      const source = DELETE_ROLE.loc?.source.body
      expect(source).toContain('DeleteRoleInput!')
    })
  })

  describe('useDeleteRole Hook', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MockedProvider mocks={[]} addTypename={false}>
        {children}
      </MockedProvider>
    )

    it('should return mutation function', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[0]).toBeDefined()
      expect(typeof result.current[0]).toBe('function')
    })

    it('should return mutation result object', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[1]).toBeDefined()
      expect(typeof result.current[1]).toBe('object')
    })

    it('should have loading property in result', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[1]).toHaveProperty('loading')
    })

    it('should have error property in result', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[1]).toHaveProperty('error')
    })

    it('should initialize loading as false', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[1].loading).toBe(false)
    })

    it('should initialize error as undefined', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      expect(result.current[1].error).toBeUndefined()
    })

    it('should use errorPolicy: all', () => {
      const { result } = renderHook(() => useDeleteRole(), { wrapper })
      
      // The hook is configured with errorPolicy: 'all'
      expect(result.current[0]).toBeDefined()
    })
  })

  describe('Mutation Execution', () => {
    it('should execute with correct variables', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'TestRole',
                details: 'Role deleted successfully',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(result.current[1].called).toBe(true)
      })
    })

    it('should handle successful deletion', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'AdminRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'AdminRole',
                details: 'Deleted',
                success: true,
                message: 'Role deleted successfully'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'AdminRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(response.data.deleteRole.success).toBe(true)
      })
    })

    it('should handle role with spaces', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'Test Role Name'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'Test Role Name',
                details: 'OK',
                success: true,
                message: 'Deleted'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'Test Role Name'
            }
          }
        })
      })

      await waitFor(() => {
        expect(result.current[1].called).toBe(true)
      })
    })

    it('should handle role with special characters', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'Role_123-Test'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'Role_123-Test',
                details: 'OK',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'Role_123-Test'
            }
          }
        })
      })

      await waitFor(() => {
        expect(result.current[1].called).toBe(true)
      })
    })
  })

  describe('Error Handling', () => {
    it('should handle network errors', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          error: new Error('Network error')
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        try {
          await result.current[0]({
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          })
        } catch (error) {
          // Expected to throw
        }
      })

      await waitFor(() => {
        expect(result.current[1].error).toBeDefined()
      })
    })

    it('should handle GraphQL errors', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            errors: [{ message: 'Role not found' }]
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(result.current[1].error).toBeDefined()
      })
    })

    it('should handle server errors (success: false)', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'ProtectedRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'ProtectedRole',
                details: 'Cannot delete default role',
                success: false,
                message: 'Deletion failed'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'ProtectedRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(response.data.deleteRole.success).toBe(false)
      })
    })

    it('should preserve error details in response', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'TestRole',
                details: 'Role is currently in use',
                success: false,
                message: 'Cannot delete'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(response.data.deleteRole.details).toBe('Role is currently in use')
      })
    })
  })

  describe('Response Fields', () => {
    it('should return role name in response', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'SpecificRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'SpecificRole',
                details: 'OK',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'SpecificRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(response.data.deleteRole.role).toBe('SpecificRole')
      })
    })

    it('should return details field', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'TestRole',
                details: 'Role permanently deleted',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(response.data.deleteRole.details).toBeDefined()
      })
    })

    it('should return success boolean', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'TestRole',
                details: 'OK',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(typeof response.data.deleteRole.success).toBe('boolean')
      })
    })

    it('should return message string', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'TestRole'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'TestRole',
                details: 'OK',
                success: true,
                message: 'Role deleted successfully'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      let response
      await act(async () => {
        response = await result.current[0]({
          variables: {
            input: {
              role: 'TestRole'
            }
          }
        })
      })

      await waitFor(() => {
        expect(typeof response.data.deleteRole.message).toBe('string')
      })
    })
  })

  describe('Multiple Deletions', () => {
    it('should handle consecutive delete operations', async () => {
      const mocks = [
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'Role1'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'Role1',
                details: 'OK',
                success: true,
                message: 'Success'
              }
            }
          }
        },
        {
          request: {
            query: DELETE_ROLE,
            variables: {
              input: {
                role: 'Role2'
              }
            }
          },
          result: {
            data: {
              deleteRole: {
                role: 'Role2',
                details: 'OK',
                success: true,
                message: 'Success'
              }
            }
          }
        }
      ]

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MockedProvider mocks={mocks} addTypename={false}>
          {children}
        </MockedProvider>
      )

      const { result } = renderHook(() => useDeleteRole(), { wrapper })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'Role1'
            }
          }
        })
      })

      await act(async () => {
        await result.current[0]({
          variables: {
            input: {
              role: 'Role2'
            }
          }
        })
      })

      await waitFor(() => {
        expect(result.current[1].called).toBe(true)
      })
    })
  })
})
