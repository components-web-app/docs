<h1>
  <LazyCwaUiInlineEdit
    v-if="$cwa.admin.isEditing"
    :model="title" label="Title"
    placeholder="Title" />
  <template v-else>
    {{ resource?.data?.title }}
  </template>
</h1>
